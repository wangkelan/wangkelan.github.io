// Connect persisted calibration jobs to the original workbench's task list.
(() => {
  let jobs = [];
  const drawNativeTasks = renderTasks;
  renderTasks = function () {
    drawNativeTasks();
    const body = taskScene.querySelector(".table-body");
    const query = taskScene.querySelector("input").value.trim();
    const rows = filter === "ended" ? [] : jobs.filter(job => job.title.includes(query));
    const fragment = document.createDocumentFragment();
    for (const job of rows) {
      const row = document.createElement("div");
      row.className = "table-row";
      row.dataset.session = job.id;
      row.innerHTML = '<div><div class="task-name"><span class="status-chip">进行中</span></div><small></small></div><span>kelan</span><span>0 位</span><div></div><button>进入任务</button>';
      row.querySelector(".task-name").prepend(document.createTextNode(job.title));
      const date = job.published.slice(0,10);
      row.querySelector("small").textContent = "创建于 " + date;
      row.children[3].textContent = date;
      row.querySelector("button").onclick = () => location.assign("./?session=" + encodeURIComponent(job.id));
      fragment.append(row);
    }
    if (rows.length) body.querySelector(".empty-tasks")?.remove();
    body.prepend(fragment);
    taskScene.querySelectorAll("[data-filter]").forEach(button => {
      const key = button.dataset.filter;
      const count = taskData.filter(row => key === "all" || row[5] === (key === "ended")).length;
      button.textContent = ({all:"全部",active:"进行中",ended:"已结束"})[key] + " " + (count + (key === "ended" ? 0 : jobs.length));
    });
    taskScene.querySelector(".task-footer").textContent = "当前展示 " + body.querySelectorAll(".table-row").length + " 项任务";
  };
  window.updatePublishedTasks = value => { jobs = value; renderTasks(); };
  taskScene.querySelector("input").oninput = () => renderTasks();
})();
