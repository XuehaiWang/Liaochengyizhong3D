// 工具栏图标。
const icons={
 strike:'<path d="M5 12V7a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v5l-3 5v3H8v-3l-5-5q-1-3 2-3l5 2m-1-5v3m4-5v5m4-4v4"/>',
 leap:'<path d="m5 10 7-7 7 7M12 4v12M4 21h16"/>',
 tabby:'<path d="M3 10V3l6 4q3-1 6 0l6-4v7c3 15-21 15-18 0Z"/><path d="M8 12v1m8-1v1m-5 3h2M12 7v2"/>',
 eye:'<path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
 hand:'<path d="M6 14V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v7c0 8-8 9-12 4l-4-6q0-3 4 1Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M2 12h2m16 0h2M12 2v2m0 16v2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 dusk:'<path d="M2 17h20M5 21h14M6 16a6 6 0 0 1 12 0M12 6V3M2 7l2.5 2M22 7l-2.5 2"/>',
 tree:'<path d="M12 22v-9m-4-1 4 4 4-4M8 18c-3 0-5-1.6-5-4.4 0-1.8.9-3.2 2.5-4C4.8 7.2 6.1 5 8.4 5 9.2 1 15 1 15.8 5 18 5 19.3 7.2 18.5 9.6c1.6.8 2.5 2.2 2.5 4C21 16.4 19 18 16 18"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
 camera:'<path d="M9 4h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3Z"/><circle cx="12" cy="13" r="4"/>',
 expand:'<path d="M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5"/>',
 help:'<circle cx="12" cy="12" r="9.6"/><path d="M9.1 9a3 3 0 1 1 5.2 2.1c-1 1.1-2.3 1-2.3 2.9m0 3h.01"/>',
 home:'<path d="M3.4 9.5 12 2l8.6 7.5V20a1 1 0 0 1-1 1H15v-7H9v7H4.4a1 1 0 0 1-1-1Z"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 up:'<path d="m5 15 7-7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
 map:'<path d="m2 5 7-2.5 6 2.5 7-2.5v16L15 21l-6-2.5L2 21Zm7-2v15m6-13v16"/>',
 orbit:'<path d="m3 8 9-5 9 5-9 5Z M3 12l9 5 9-5M3 16l9 5 9-5"/>',
 walk:'<circle cx="13.5" cy="4.2" r="2"/><path d="m6 13 1-4 5-2 3 4 4 1M12 7l-2 7 5 3 1 5m-6-8-1 4-4 3"/>',
 fly:'<path d="M21 3 3 10l8 3 3 8ZM11 13 21 3"/>',
 play:'<path d="M6.5 4.4c0-1 1-1.6 1.9-1.1l12 7.6a1.3 1.3 0 0 1 0 2.2l-12 7.6c-.9.5-1.9-.1-1.9-1.1Z"/>',
 pause:'<path stroke-width="3.5" d="M8 5v14M16 5v14"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',go:'<path d="m9 5 7 7-7 7"/>'
};
function svg(name){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'}
document.querySelectorAll('[data-i]').forEach(el=>{el.insertAdjacentHTML('afterbegin',svg(el.dataset.i));if(el.title)el.setAttribute('aria-label',el.title)});
