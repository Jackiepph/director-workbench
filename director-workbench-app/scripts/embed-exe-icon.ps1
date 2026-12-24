<#
  导演工作台 · Director Workbench (DWB)
  Copyright (c) 2026 二次元bug
  Repository: https://github.com/Jackiepph/director-workbench
  License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
#>
param(
  [Parameter(Mandatory = $true)][string]$ExePath,
  [Parameter(Mandatory = $true)][string]$IcoPath
)

$ErrorActionPreference = 'Stop'

$exeFull = (Resolve-Path -LiteralPath $ExePath).Path
$icoFull = (Resolve-Path -LiteralPath $IcoPath).Path

$cs = @'
using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;

public static class WinExeIconWriter {
  const uint LOAD_LIBRARY_AS_DATAFILE = 0x00000002;
  const ushort LANG_EN_US = 1033;

  delegate bool EnumResNameProc(IntPtr hModule, IntPtr lpszType, IntPtr lpszName, IntPtr lParam);
  delegate bool EnumResLangProc(IntPtr hModule, IntPtr lpszType, IntPtr lpszName, ushort wIDLanguage, IntPtr lParam);

  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
  static extern IntPtr LoadLibraryExW(string lpFileName, IntPtr hFile, uint dwFlags);

  [DllImport("kernel32.dll", SetLastError = true)]
  static extern bool FreeLibrary(IntPtr hModule);

  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
  static extern bool EnumResourceNamesW(IntPtr hModule, IntPtr lpszType, EnumResNameProc lpEnumFunc, IntPtr lParam);

  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
  static extern bool EnumResourceLanguagesW(IntPtr hModule, IntPtr lpszType, IntPtr lpszName, EnumResLangProc lpEnumFunc, IntPtr lParam);

  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
  static extern IntPtr BeginUpdateResourceW(string pFileName, [MarshalAs(UnmanagedType.Bool)] bool bDeleteExistingResources);

  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
  static extern bool UpdateResourceW(IntPtr hUpdate, IntPtr lpType, IntPtr lpName, ushort wLanguage, byte[] lpData, uint cbData);

  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
  static extern bool UpdateResourceW(IntPtr hUpdate, IntPtr lpType, string lpName, ushort wLanguage, byte[] lpData, uint cbData);

  [DllImport("kernel32.dll", SetLastError = true)]
  static extern bool EndUpdateResourceW(IntPtr hUpdate, [MarshalAs(UnmanagedType.Bool)] bool fDiscard);

  [DllImport("shell32.dll")]
  static extern void SHChangeNotify(int wEventId, uint uFlags, IntPtr dwItem1, IntPtr dwItem2);

  static bool IsIntResource(IntPtr p) { return ((ulong)p >> 16) == 0; }

  class ResEntry {
    public int Type;
    public bool IsInt;
    public ushort IntId;
    public string StrName;
    public ushort Lang;
  }

  public static int Embed(string exePath, string icoPath) {
    byte[] ico = File.ReadAllBytes(icoPath);
    if (ico.Length < 22) throw new Exception("Invalid ICO file (too small).");
    ushort reserved = BitConverter.ToUInt16(ico, 0);
    ushort icoType = BitConverter.ToUInt16(ico, 2);
    ushort count = BitConverter.ToUInt16(ico, 4);
    if (reserved != 0 || icoType != 1 || count == 0) {
      throw new Exception("Invalid ICO header.");
    }

    // 1. Discover existing RT_GROUP_ICON (14) and RT_ICON (3) entries
    var existing = new List<ResEntry>();
    ushort primaryGroupId = 1;
    bool foundGroupId = false;
    IntPtr hMod = LoadLibraryExW(exePath, IntPtr.Zero, LOAD_LIBRARY_AS_DATAFILE);
    if (hMod != IntPtr.Zero) {
      try {
        foreach (int rt in new int[] { 14, 3 }) {
          EnumResourceNamesW(hMod, (IntPtr)rt, (hm, t, n, lp) => {
            bool isInt = IsIntResource(n);
            ushort id = isInt ? (ushort)((ulong)n) : (ushort)0;
            string sname = isInt ? null : Marshal.PtrToStringUni(n);
            if (rt == 14 && isInt && !foundGroupId) {
              primaryGroupId = id;
              foundGroupId = true;
            }
            EnumResourceLanguagesW(hm, t, n, (hm2, t2, n2, lang, lp2) => {
              existing.Add(new ResEntry { Type = rt, IsInt = isInt, IntId = id, StrName = sname, Lang = lang });
              return true;
            }, IntPtr.Zero);
            return true;
          }, IntPtr.Zero);
        }
      } finally {
        FreeLibrary(hMod);
      }
    }

    // 2. Build RT_ICON frames + GRPICONDIR (6 + 14 * count bytes)
    byte[] grp = new byte[6 + 14 * count];
    grp[0] = 0; grp[1] = 0;
    grp[2] = 1; grp[3] = 0;
    grp[4] = (byte)(count & 0xFF);
    grp[5] = (byte)((count >> 8) & 0xFF);

    var frames = new List<byte[]>();
    for (int i = 0; i < count; i++) {
      int dirOff = 6 + i * 16;
      byte w = ico[dirOff + 0];
      byte h = ico[dirOff + 1];
      byte cc = ico[dirOff + 2];
      byte rsv = ico[dirOff + 3];
      ushort planes = BitConverter.ToUInt16(ico, dirOff + 4);
      ushort bpp = BitConverter.ToUInt16(ico, dirOff + 6);
      uint bytesInRes = BitConverter.ToUInt32(ico, dirOff + 8);
      uint imgOffset = BitConverter.ToUInt32(ico, dirOff + 12);

      if (planes == 0) planes = 1;
      if (bpp == 0) bpp = 32;
      if (imgOffset + bytesInRes > (uint)ico.Length) {
        throw new Exception("Corrupt ICO entry #" + (i + 1));
      }

      byte[] frame = new byte[bytesInRes];
      Buffer.BlockCopy(ico, (int)imgOffset, frame, 0, (int)bytesInRes);
      frames.Add(frame);

      int gOff = 6 + i * 14;
      grp[gOff + 0] = w;
      grp[gOff + 1] = h;
      grp[gOff + 2] = cc;
      grp[gOff + 3] = rsv;
      grp[gOff + 4] = (byte)(planes & 0xFF);
      grp[gOff + 5] = (byte)((planes >> 8) & 0xFF);
      grp[gOff + 6] = (byte)(bpp & 0xFF);
      grp[gOff + 7] = (byte)((bpp >> 8) & 0xFF);
      Buffer.BlockCopy(BitConverter.GetBytes(bytesInRes), 0, grp, gOff + 8, 4);
      ushort iconId = (ushort)(i + 1);
      grp[gOff + 12] = (byte)(iconId & 0xFF);
      grp[gOff + 13] = (byte)((iconId >> 8) & 0xFF);
    }

    // 3. Apply PE resource update atomically
    IntPtr hUpd = BeginUpdateResourceW(exePath, false);
    if (hUpd == IntPtr.Zero) {
      throw new Exception("BeginUpdateResourceW failed: Win32 error " + Marshal.GetLastWin32Error());
    }
    bool ok = false;
    try {
      foreach (var e in existing) {
        if (e.IsInt) {
          UpdateResourceW(hUpd, (IntPtr)e.Type, (IntPtr)e.IntId, e.Lang, null, 0);
        } else {
          UpdateResourceW(hUpd, (IntPtr)e.Type, e.StrName, e.Lang, null, 0);
        }
      }
      for (int i = 0; i < frames.Count; i++) {
        byte[] frame = frames[i];
        if (!UpdateResourceW(hUpd, (IntPtr)3, (IntPtr)(i + 1), LANG_EN_US, frame, (uint)frame.Length)) {
          throw new Exception("UpdateResourceW(RT_ICON #" + (i + 1) + ") failed: Win32 error " + Marshal.GetLastWin32Error());
        }
      }
      if (!UpdateResourceW(hUpd, (IntPtr)14, (IntPtr)primaryGroupId, LANG_EN_US, grp, (uint)grp.Length)) {
        throw new Exception("UpdateResourceW(RT_GROUP_ICON) failed: Win32 error " + Marshal.GetLastWin32Error());
      }
      ok = true;
    } finally {
      if (!EndUpdateResourceW(hUpd, !ok)) {
        if (ok) throw new Exception("EndUpdateResourceW failed: Win32 error " + Marshal.GetLastWin32Error());
      }
    }

    SHChangeNotify(0x08000000, 0x0000, IntPtr.Zero, IntPtr.Zero);
    return count;
  }
}
'@

Add-Type -TypeDefinition $cs
$written = [WinExeIconWriter]::Embed($exeFull, $icoFull)
Write-Host "[icon] Embedded $written icon sizes into $exeFull"
