// Handle toolbar invocation explicitly so Chrome grants activeTab for that tab.
function configurePanel() {
  chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:false}).catch(console.error);
}
chrome.runtime.onInstalled.addListener(configurePanel);
chrome.runtime.onStartup.addListener(configurePanel);
configurePanel();
chrome.action.onClicked.addListener(tab=>{
  if(Number.isInteger(tab.id)) chrome.sidePanel.open({tabId:tab.id}).catch(console.error);
});
