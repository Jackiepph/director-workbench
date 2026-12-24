/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
'use strict';

function releaseNumber(version){
  const [major,minor]=version.split('.');
  return major+'.'+minor.padStart(2,'0');
}

module.exports={releaseNumber};
