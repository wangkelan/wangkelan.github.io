// Use the same job and candidate records as the workbench.
export function openProductQuestion(text){
  let answer,action,open;
  const people=demoJobs.flatMap(job=>jobState(job).candidates.map(person=>({job,person})));
  if(/面试结果.{0,6}对比|对比.{0,8}面试结果/.test(text)){
   const assessments=jobState('AI 全栈工程师').candidates.slice().sort((a,b)=>b.score-a.score).slice(0,3);
   answer='当前演示岗位还没有面试评分。可以先对照这几位的简历评估：\n\n'+assessments.map(c=>c.name+' · '+c.points.join('、')).join('\n');
   action='查看候选人评估';open=()=>{openThread('AI 全栈工程师');if(assessments.length)openReport(assessments[0].id)};
  }else if(/还没邀约|尚未邀约/.test(text)){
   const available=people.filter(({person})=>['new','consider'].includes(person.status));
   answer=available.length?'还有 '+available.length+' 位人选可以继续了解：\n\n'+available.map(({person,job})=>person.name+' · '+job+' · '+statusLabels[person.status]).join('\n'):'当前示例任务中没有待邀约人选。';
   action='查看招聘任务';open=()=>setScene('tasks');
  }else if(/招聘.{0,4}进展|招聘.{0,4}关键数据/.test(text)){
   answer='当前有 '+taskData.filter(row=>!row[5]).length+' 个进行中的岗位。示例任务里有 '+people.filter(({person})=>person.status==='new').length+' 位新推荐，'+scheduleRows.filter(r=>r.state==='时间确认中').length+' 项沟通正在确认时间。';
   action='打开招聘简报';open=()=>setScene('brief');
  }else return false;
  const record={title:text,messages:[['user',text],['agent',answer]],action,open};
  const row=document.createElement('button'),title=document.createElement('span');
  row.className='recent-item';title.textContent=text;row.append(title);$('recent').prepend(row);
  row.onclick=()=>window.openWorkbenchRecord(record);
  row.click();
  return true;
 }
