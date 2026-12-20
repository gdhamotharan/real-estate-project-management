// Every detail the agreement captures. A field is [key, label, type, options].
const titles = ["Mr.", "Mrs.", "Ms.", "M/s."];
const relations = ["son of", "daughter of", "wife of"];
const person = prefix => [
  [`${prefix}Title`, "Title", "select", titles], [`${prefix}Name`, "Full name"],
  [`${prefix}Relation`, "Relation", "select", relations], [`${prefix}RelationName`, "Name of father or husband"],
  [`${prefix}Age`, "Age", "number"], [`${prefix}Address`, "Address", "textarea"],
];

export const groups = [
  { title: "Execution", fields: [["date", "Date of document", "date"], ["place", "Place of execution"]] },
  { title: "Vendor (seller)", fields: [...person("vendor"), ["vendorPronoun", "Refer to vendor as", "select", ["she", "he"]]] },
  { title: "Power of Attorney", toggle: "hasPoa", show: "showPoa", fields: [...person("poa"), ["poaDate", "Power of Attorney date", "date"], ["poaDocNo", "Document number"], ["poaYear", "Year"], ["poaBook", "Book"], ["poaSro", "Sub-Registrar office"]] },
  { title: "Purchaser (buyer)", fields: person("buyer") },
  { title: "Property (Schedule A)", fields: [
    ["siteType", "Description of site", "select", ["vacant house site", "house site with building"]],
    ["plotNo", "Plot number"], ["street", "Street"], ["locality", "Locality"], ["city", "City"],
    ["landArea", "Land extent (sq.ft)", "number"], ["building", "Building on the land"],
    ["surveyNo", "Old survey number"], ["newSurveyNo", "New sub-division survey number"], ["pattaNo", "Patta number"],
    ["village", "Village"], ["taluk", "Taluk"], ["district", "District"]] },
  { title: "How the first party got the property", toggle: "hasHistory", show: "showHistory", prefilled: ["deedSro"], fields: [["prevOwner", "Previous owner"], ["prevOwnerRelation", "Previous owner relation"], ["deedNo", "Sale deed document number"], ["deedYear", "Year"], ["deedDate", "Deed date", "date"], ["deedBook", "Book"], ["deedSro", "Sub-Registrar office"]] },
  { title: "Boundaries", toggle: "hasBoundaries", show: "showBoundaries", fields: [["north", "North"], ["south", "South"], ["east", "East"], ["west", "West"]] },
  { title: "Measurements (feet)", toggle: "hasMeasurements", show: "showMeasurements", fields: [["northFt", "Northern side (east to west)", "number"], ["southFt", "Southern side (east to west)", "number"], ["eastFt", "Eastern side (north to south)", "number"], ["westFt", "Western side (north to south)", "number"]] },
  { title: "Sale terms", fields: [["uds", "Undivided share of land (sq.ft)", "number"], ["price", "Total sale price (Rs.)", "number"], ["advance", "Advance paid (Rs.)", "number"], ["advanceMode", "Advance paid by", "select", ["cheque", "demand draft", "bank transfer", "cash"]], ["advanceRef", "Cheque or transaction number"], ["period", "Complete the sale within"]] },
  { title: "Other terms", fields: [
    ["marketValue", "Market value (Rs.)", "number"], ["relationship", "Relationship to the first party"], ["howHeld", "How the property is jointly held", "textarea"],
    ["firstShare", "Share allotted to the first party", "textarea"], ["secondShare", "Share allotted to the second party", "textarea"], ["shareReleased", "Share being released"],
    ["loanAmount", "Loan amount (Rs.)", "number"], ["interestRate", "Interest rate (% a year)", "number"], ["repayment", "Repayment period"],
    ["rent", "Monthly rent (Rs.)", "number"], ["deposit", "Security deposit (Rs.)", "number"], ["leaseStart", "Lease start date", "date"], ["leaseMonths", "Lease period (months)", "number"], ["rentDay", "Rent due by day of month"], ["noticePeriod", "Notice period"],
    ["powers", "Powers given to the agent", "textarea"], ["validUntil", "Power valid until"]] },
  { title: "Document being corrected or cancelled", fields: [["originalType", "Type of original document"], ["originalDate", "Date of original document", "date"], ["originalDocNo", "Original document number"], ["originalYear", "Original document year"], ["originalSro", "Original Sub-Registrar office"], ["wrongText", "Wording that is wrong", "textarea"], ["correctText", "Correct wording", "textarea"], ["cancelReason", "Reason for cancellation", "textarea"], ["refund", "Amount to be returned (Rs.)", "number"]] },
  { title: "Builder", toggle: "hasBuilder", show: "showBuilder", fields: [["builderFirm", "Firm name"], ["builderProprietor", "Proprietor"], ["builderAddress", "Office address", "textarea"]] },
  { title: "Apartment (Schedule C)", toggle: "hasFlat", show: "showFlat", fields: [["flatNo", "Flat number"], ["flatFloor", "Floor"], ["flatBlock", "Block or apartment name"], ["builtUp", "Built-up area (sq.ft)", "number"], ["superArea", "Super built-up area (sq.ft)", "number"], ["parking", "Car parking"]] },
  // Blank witness lines are filled in by hand at signing, so they print unless left out.
  { title: "Witnesses", toggle: "hasWitnesses", show: "showWitnesses", always: true, fields: [["witness1", "Witness 1: name and address", "textarea"], ["witness2", "Witness 2: name and address", "textarea"]] },
];

export const toggles = groups.flatMap(g => (g.toggle ? [g.toggle] : []));
export const keys = [...groups.flatMap(g => g.fields.map(f => f[0])), ...toggles, ...groups.flatMap(g => (g.show ? [g.show] : []))];
