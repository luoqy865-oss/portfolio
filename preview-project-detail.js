(() => {
  const allowed=[1,2,3,5,6,7,8];
  const parsed=Number.parseInt(new URLSearchParams(location.search).get('project'),10);
  if(parsed===2){location.replace('phone-review/index.html?v=20261125phone');return;}
  if(parsed===5){location.replace('jiadian/index.html');return;}
  const number=allowed.includes(parsed)?parsed:1;
  const name=projectNames[number-1];
  const id=String(number).padStart(2,'0');
  document.title=name+'｜项目经历';
  const photo=(n,cls='')=>`<div class="case-image ${cls}" role="img" aria-label="项目图片 ${n} 展示区域"><div><span>图片展示区域</span><small>IMAGE ${n}</small></div></div>`;
  const copy=(label='文字说明区域')=>`<div class="case-copy" aria-label="${label}"><span class="copy-label">${label}</span><div class="copy-lines" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
  const kicker=(text)=>`<div class="case-kicker">PROJECT ${id}　/　<b>${text}</b></div>`;
  const section=(tag,title)=>`<div class="case-section-head"><h2>${title}</h2><span>${tag} / 文字与图片待补充</span></div>`;
  const meta=()=>`<div class="case-meta"><div><small>PROJECT</small><span>项目信息预留</span></div><div><small>ROLE</small><span>个人工作预留</span></div><div><small>RESULT</small><span>项目成果预留</span></div></div>`;
  const device=(n,main=false)=>`<div class="device ${main?'center':''}">${photo(n)}<div class="device-lines" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
  const pages={
    1:{theme:'outdoor',content:`
      <section class="outdoor-hero"><div>${kicker('OUTDOOR')}<h1 class="case-title">户外<br><em>运动</em></h1><p class="case-subtitle">项目介绍</p>${copy('项目简介文字区域')}</div><div class="outdoor-visual">${photo('01')}<div class="outdoor-stamp">OUTDOOR<br>PROJECT</div></div></section>
      <section class="case-section">${section('SELECTED WORK','内容展示')}<div class="outdoor-strip">${photo('02')}${photo('03')}${photo('04')}</div><div class="outdoor-notes">${copy('图片说明区域')}${copy('项目工作说明区域')}</div></section>
      <section class="case-section">${section('PROJECT NOTES','项目记录')}${meta()}</section>`},
    2:{theme:'phone',content:`
      <section class="phone-hero">${kicker('MOBILE REVIEW')}<h1 class="case-title">手机<em>测评</em></h1>${copy('项目简介文字区域')}<div class="phone-devices">${device('01')}${device('02',true)}${device('03')}</div></section>
      <section class="case-section phone-detail"><div>${kicker('PROJECT OVERVIEW')}<h2 class="case-subtitle">项目概览</h2>${copy('项目背景与内容说明区域')}${meta()}</div>${photo('04')}</section>
      <section class="case-section">${section('CONTENT GALLERY','图文展示')}<div class="phone-gallery">${photo('05')}${photo('06')}${photo('07')}</div>${copy('展示内容说明区域')}</section>`},
    3:{theme:'homecase',content:`
      <section class="homecase-hero"><div class="homecase-top"><div>${kicker('HOME & LIVING')}<h1 class="case-title">家居<br><em>内容</em></h1></div>${copy('项目简介文字区域')}</div><div class="homecase-grid">${photo('01')}${photo('02')}${photo('03')}</div></section>
      <section class="case-section homecase-band"><div>${kicker('PROJECT OVERVIEW')}<h2 class="case-subtitle">项目概览</h2>${copy('项目背景与工作内容区域')}</div>${photo('04')}</section>
      <section class="case-section">${section('SELECTED STORIES','内容细节')}<div class="homecase-columns">${photo('05')}${photo('06')}</div>${copy('图片与内容说明区域')}</section>`},
    5:{theme:'appliance',content:`
      <section class="appliance-hero"><div>${kicker('APPLIANCE REVIEW')}<h1 class="case-title">家电<br><em>测评</em></h1><p class="case-subtitle">项目概览</p>${copy('项目介绍文字区域')}${meta()}</div><div class="appliance-board"><div class="board-bar"><span>CONTENT FRAME</span><span>图片预留</span></div>${photo('01')}</div></section>
      <section class="case-section">${section('PROJECT FLOW','项目过程')}<div class="process-rail"><div><small>01</small><strong>选题</strong><span>文字展示区域</span></div><div><small>02</small><strong>内容制作</strong><span>文字展示区域</span></div><div><small>03</small><strong>图文呈现</strong><span>文字展示区域</span></div><div><small>04</small><strong>项目成果</strong><span>文字展示区域</span></div></div></section>
      <section class="case-section">${section('PROJECT DETAILS','作品展示')}<div class="appliance-gallery">${photo('02')}${photo('03')}</div>${copy('图片与流程说明区域')}</section>`},
    6:{theme:'meituan',content:`
      <section class="meituan-hero"><div>${kicker('CAMPAIGN')}<h1 class="case-title">美团<br><em>项目</em></h1>${copy('项目简介文字区域')}<div class="campaign-labels"><span>活动内容</span><span>图文展示</span><span>项目成果</span></div></div><div class="meituan-stage">${photo('01')}</div></section>
      <section class="case-section"><div class="meituan-intro"><div>${kicker('PROJECT OVERVIEW')}<h2 class="case-subtitle">项目概览</h2></div>${copy('项目背景与任务说明区域')}</div></section>
      <section class="case-section">${section('SELECTED CONTENT','图文作品')}<div class="meituan-three">${photo('02')}${photo('03')}${photo('04')}</div>${copy('作品说明区域')}</section>
      <section class="case-section">${section('PROJECT NOTES','项目记录')}${meta()}</section>`},
    7:{theme:'anta',content:`
      <section class="anta-hero"><div>${kicker('RESEARCH & ANALYSIS')}<h1 class="case-title">安踏<br><em>分析</em></h1>${copy('项目简介文字区域')}${meta()}</div><div class="anta-feature"><div class="case-kicker">PROJECT <b>REPORT</b></div>${photo('01')}</div></section>
      <section class="case-section">${section('PROJECT OVERVIEW','分析概览')}<div class="anta-dashboard">${photo('02')}<div class="anta-metrics"><div><strong>—</strong><span>信息展示区域</span></div><div><strong>—</strong><span>信息展示区域</span></div><div><strong>—</strong><span>信息展示区域</span></div><div><strong>—</strong><span>信息展示区域</span></div></div></div>${copy('分析内容说明区域')}</section>
      <section class="case-section">${section('RESEARCH MATERIAL','分析材料')}<div class="anta-gallery">${photo('03')}${photo('04')}${photo('05')}</div>${copy('图表与结论说明区域')}</section>`},
    8:{theme:'oppo',content:`
      <section class="oppo-hero"><div>${kicker('CREATOR PARTNERSHIP')}<h1 class="case-title"><em>OPPO</em><br>项目</h1><p class="case-subtitle">项目介绍</p>${copy('项目简介文字区域')}${meta()}</div><div class="oppo-cover">${photo('01')}</div></section>
      <section class="case-section oppo-steps"><div class="oppo-sidebar">项目<br>过程<span style="color:var(--case-accent)">.</span></div><div><div class="oppo-step"><span class="step-no">01</span><div><h3>达人筛选</h3>${copy('文字说明区域')}</div></div><div class="oppo-step"><span class="step-no">02</span><div><h3>沟通与合作</h3>${copy('文字说明区域')}</div></div><div class="oppo-step"><span class="step-no">03</span><div><h3>项目成果</h3>${copy('文字说明区域')}</div></div></div></section>
      <section class="case-section">${section('SELECTED MATERIAL','项目材料')}<div class="oppo-gallery">${photo('02')}${photo('03')}</div>${copy('图片与材料说明区域')}</section>`}
  };
  const selected=pages[number];
  const main=document.querySelector('#case-main');
  main.className='case-main '+selected.theme;
  main.innerHTML=selected.content+`<a class="case-back" href="项目经历预览.html?project=${number}&amp;v=20261124i&amp;v=20261124i">← 返回项目经历</a>`;
})();
