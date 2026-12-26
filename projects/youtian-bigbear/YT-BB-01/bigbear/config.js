// Trial defaults. Only configure after the domain and data source are approved.
// Never ship API credentials or signed private links with a mini program.
module.exports = {
  campEnabled: true, zooApi: '',
  lodging: 'https://www.destinationbigbear.com/',
  // Add a verified public host here only if it supports the required WeChat business-domain verification.
  webHosts: [], publicPhones: {},
  // Optional company-hosted Mandarin narration files, keyed by point number.
  voice: {}, voiceHosts: [],
  // Signed agreements and approved public links only. No default tracking or collection.
  partners: {}
}
