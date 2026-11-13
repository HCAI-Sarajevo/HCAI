(() => {
 'use strict';
 const filter=document.querySelector('#announcement-status-filter');
 const groups=[...document.querySelectorAll('[data-announcement-group]')];
 filter?.addEventListener('change',()=>{
  const status=filter.value;
  groups.forEach(group=>group.hidden=status!=='all'&&group.dataset.announcementGroup!==status);
 });
})();
