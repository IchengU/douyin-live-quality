const $ = selector => document.querySelector(selector);
const enabled = $('#enabled'), quality = $('#quality'), notify = $('#notify');
const defaults = {enabled:true, quality:'best', notify:true};
function render(settings) {
  enabled.checked = settings.enabled;
  quality.value = settings.quality;
  notify.checked = settings.notify;
  $('fieldset').disabled = !settings.enabled;
  $('#mode').textContent = settings.enabled ? '进入直播间时自动选择' : '已暂停，使用播放器当前画质';
  $('#hint').textContent = settings.quality === 'best' ? '按直播间菜单顺序选择最高档位' : '没有这一档时，选择最高可用画质';
}
async function save(settings) {
  render(settings);
  $('#status').textContent = '正在保存…';
  try {
    await chrome.storage.local.set(settings);
    $('#status').textContent = '已保存到本机';
  } catch {
    $('#status').textContent = '保存失败，请重新打开';
  }
}
chrome.storage.local.get(defaults).then(settings => {
  render(settings);
  enabled.disabled = $('button').disabled = false;
  $('#status').textContent = '设置自动保存在本机';
  $('main').onchange = () => save({enabled:enabled.checked,quality:quality.value,notify:notify.checked});
  $('button').onclick = () => save(defaults);
}).catch(()=> $('#status').textContent='读取失败，请重新打开');
