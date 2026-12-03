// The workbench owns membership and each button's profile or member-list action.
function updateCollaboratorAvatars(group, memberCount) {
  if (!group) return;
  const portraits = group.querySelectorAll("[data-member]");
  const more = group.querySelector(".cx-members-more");
  const remaining = memberCount - portraits.length;

  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "岗位协作者");
  more.hidden = remaining <= 0;
  more.textContent = remaining > 0 ? "+" + remaining : "";
  more.setAttribute("aria-label", "另有 " + remaining + " 位协作者，查看全部 " + memberCount + " 位协作者");
  const visible = portraits.length + Number(remaining > 0);
  group.style.setProperty("--avatar-steps", Math.max(0, visible - 1));

  const summary = group.previousElementSibling;
  if (summary?.id === "collaboration" && !group.parentElement.classList.contains("thread-collaborators")) {
    const controls = document.createElement("div");
    controls.className = "thread-collaborators";
    summary.before(controls);
    controls.append(summary, group);
  }
}
