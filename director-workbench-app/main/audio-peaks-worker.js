/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const {parentPort,workerData}=require('node:worker_threads');

// A bounded-memory second pass uses the exact decoded sample count, including variable-rate input.
async function decodePeaks({ffmpeg,source,temp,bins}){
  const output=await fs.promises.open(temp,'wx');
  try{
    // FFmpeg writes pipe:1 directly to the spool descriptor without copying each chunk through JS.
    const child=spawn(ffmpeg,['-nostdin','-v','error','-protocol_whitelist','file,pipe','-i',source,
      '-map','0:a:0','-vn','-ac','1','-ar','4000','-f','s16le','pipe:1'],
      {windowsHide:true,stdio:['ignore',output.fd,'ignore']});
    await new Promise((resolve,reject)=>{
      child.once('error',reject);
      child.once('close',code=>code===0?resolve():reject(Error('FFmpeg 音轨解码失败 ('+code+')')));
    });
    const samples=(await fs.promises.stat(temp)).size/2;
    if(!Number.isInteger(samples)||!samples)throw Error('没有可解码的音频采样');
    const peaks=Array.from({length:bins},()=>[Infinity,-Infinity]);
    let index=0;
    // Regular file reads may be short or odd-sized; keep the incomplete sample.
    let carry=Buffer.alloc(0);
    for await(let chunk of fs.createReadStream(temp)){
      if(carry.length)chunk=Buffer.concat([carry,chunk]);
      const end=chunk.length & ~1;
      carry=chunk.subarray(end);
      for(let offset=0;offset<end;offset+=2,index++){
        const value=chunk.readInt16LE(offset)/32768;
        if(bins>samples){
          for(let bin=Math.ceil(index*bins/samples);bin<Math.ceil((index+1)*bins/samples);bin++)peaks[bin]=[value,value];
        }else{
          const pair=peaks[Math.floor(index*bins/samples)];
          pair[0]=Math.min(pair[0],value);pair[1]=Math.max(pair[1],value);
        }
      }
    }
    return {bins,samples,sampleRate:4000,peaks};
  }finally{
    await output.close();
    await fs.promises.rm(temp,{force:true});
  }
}
if(parentPort)decodePeaks(workerData).then(data=>parentPort.postMessage({data}),error=>parentPort.postMessage({error:error.message}));
