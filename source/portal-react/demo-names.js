// Real names and numbers in the sample data, and the made-up ones that builds for other people carry instead.
// Used by the static build, and by portal-api/tools/package-demo.mjs.
export const replacements = [
  [/Dhamotharan Gurusamy/g, "Karthik Raman"],
  [/Dhamotharan/g, "Karthik"],
  [/Gokul Nagar/g, "Sample Nagar"],
  [/Rajakilpakkam/g, "Lotuspakkam"],
  // The two numbers quoted in the note about the scanned agreement.
  [/\b3227\b/g, "1000"],
  [/\b1073\b/g, "1001"],
];

export const scrub = text => replacements.reduce((s, [from, to]) => s.replace(from, to), text);
