// Built-in templates. These are starting drafts: an advocate or deed writer must check
// the wording, stamp duty and registration requirements before any of them is signed.
// Syntax is described in engine.js. Users can copy a template and change it.

const scheduleA = `## SCHEDULE - A

All that piece and parcel of {{siteType}} at Plot bearing No.{{plotNo}}, {{street}}, {{locality}}, {{city}}, measuring {{landArea}} Square feet{{#if building}} with {{building}}{{/if}}, comprised in Survey No.{{surveyNo}}{{#if pattaNo}}, Patta No.{{pattaNo}}{{/if}}{{#if newSurveyNo}}, as per Patta comprised in New Sub-division Survey No.{{newSurveyNo}}{{/if}} of {{village}} Village, {{taluk}} Taluk, {{district}} District{{#if hasBoundaries}}, and the land being bounded on the;{{/if}}{{#if hasNoBoundaries}}.{{/if}}

{{#if hasBoundaries}}

@boundaries

{{/if}}

{{#if hasMeasurements}}

@measurements

{{/if}}`;

const flatSchedule = letter => `{{#if hasFlat}}
## SCHEDULE - ${letter}

Residential Flat No.{{flatNo}} on the {{flatFloor}} floor{{#if flatBlock}} of {{flatBlock}}{{/if}}, having a built-up area of {{builtUp}} square feet{{#if superArea}} (super built-up area {{superArea}} square feet){{/if}}{{#if parking}}, together with {{parking}}{{/if}}, constructed or to be constructed on the land described in Schedule - A.
{{/if}}`;

const titleRecital = "{{#if hasHistory}}having acquired the same from {{prevOwner}} {{prevOwnerRelation}}, under Sale Deed Document No.{{deedNo}} of {{deedYear}}, dated {{date:deedDate}}, Book {{deedBook}}, registered in the office of the Sub-Registrar, {{deedSro}}, {{/if}}";

// Opening, parties, body, schedule and signatures shared by most deeds.
const deed = (title, first, second, body, { schedule = scheduleA } = {}) => `# ${title}

This ${title.replace(/\b(\w)(\w*)/g, (m, a, b) => a + b.toLowerCase())} is executed at {{place}} on this {{longdate:date}} BY AND BETWEEN {{party:vendor}}, hereinafter called the **"${first}"**;

^**AND**

{{party:buyer}}, hereinafter called the **"${second}"**.

The terms **${first}** and **${second}** shall, wherever the context so admits, include their heirs, successors, legal representatives, executors, administrators and assigns.

NOW THIS DEED WITNESSETH AS FOLLOWS:

${body}

${schedule}

IN WITNESS WHEREOF the parties have signed this deed on the day, month and year first above written.

@signatures ${first}, ${second}

{{#if hasWitnesses}}

@witnesses

{{/if}}`;

const owns = first => `WHEREAS the ${first} is the absolute owner of the property described in Schedule - A, ${titleRecital}and is in possession and enjoyment of it.`;

const t = (id, type, name, body) => ({ id, type, name, body, builtIn: true });

export const builtInTemplates = [
  t("sale-agreement-uds", "sale-agreement", "Undivided share with builder (2012 format)", `# AGREEMENT FOR SALE OF UNDIVIDED SHARE OF LAND

This Agreement of Sale Executed at {{place}} this {{longdate:date}} BETWEEN {{party:vendor}}{{#if hasPoa}}, represented by {{her}} Power of Attorney {{party:poa}}, (Under Deed of General Power of Attorney dated {{date:poaDate}} and registered as Document No.{{poaDocNo}} of {{poaYear}}, Book {{poaBook}}, on the file in the Office of the Sub-Registrar, {{poaSro}}){{/if}}, hereinafter called the **"VENDOR"**.

^**AND**

{{party:buyer}}, hereinafter called the **"PURCHASER"**.

The terms the **VENDOR** and **PURCHASER** shall wherever the context so admits shall mean and include their successors, heirs, legal representatives, executors, administrators and assigns witnesseth;

NOW THIS AGREEMENT OF SALE WITNESSETH AS FOLLOWS:

WHEREAS the **"VENDOR"** is the absolute owner of {{siteType}} bearing Plot No.{{plotNo}}, {{street}}, {{locality}}, {{city}}, measuring {{landArea}} Square feet of land, comprised in Survey No.{{surveyNo}}{{#if pattaNo}}, Patta No.{{pattaNo}}{{/if}}{{#if newSurveyNo}}, as per Patta comprised in New Sub-division Survey No.{{newSurveyNo}}{{/if}} of {{village}} Village, {{taluk}} Taluk, {{district}} District, that has been more fully described in the schedule **A** hereunder{{#if hasHistory}} and was purchased by the **"VENDOR"** out of {{her}} own funds and savings with out ancestral nucleus from {{prevOwner}} {{prevOwnerRelation}}, vide Registered Sale Deed Document No.{{deedNo}} of {{deedYear}}, dated {{date:deedDate}}, Book {{deedBook}}, on the file in the office of Sub-Registrar, {{deedSro}}{{/if}}.

WHEREAS the **"VENDOR"** is in possession and peaceful enjoyment of the schedule mention property hereunder as its absolute owner, ever since the day of purchase.

WHEREAS the **"VENDOR"** herein has decided to sell the Schedule - A mentioned property hereunder by undivided shares to the proposed purchaser(s) free of all encumbrances.

{{#if hasBuilder}}
WHEREAS the **"VENDOR"** has authorised and appoint M/s.{{builderFirm}}, Represented by its Proprietor {{builderProprietor}}, having its Office at {{builderAddress}}, for Construction of the residential Flats over the schedule - B mentioned property and the **"PURCHASER"** agrees to the same.
{{/if}}

WHEREAS the **"VENDOR"**{{#if hasPoa}} through {{her}} General Power of Attorney{{/if}} has offered to sell **{{uds}} square feet of undivided share of land** morefully described in the schedule **B** hereunder to the **"PURCHASER"** for a total sale consideration of {{money:price}} and the **"PURCHASER"** has agreed to purchase the same for the said consideration.

NOW THIS INDENTURE OF SALE AGREEMENT WITNESSETH as follows:

That in pursuance of the above said agreement the **"PURCHASER"** has paid a sum of {{money:advance}} by {{advanceMode}}{{#if advanceRef}} No.{{advanceRef}}{{/if}}, as advance to the **"VENDOR"**, on this day, the receipt of which the **"VENDOR"** hereby acknowledges, leaving the balance of {{money:balance}} to be paid at the time of Registration of the Sale Deed.

The Sale transaction shall be completed on or before {{period}}.

The **"PURCHASER"** shall bear all the expenses towards the Stamp Duty, Registration Charges, Drafting of Sale Deed and other incidental expenses for registering the Sale Document in respect of the schedule - B mentioned property.

The **"VENDOR"** further declares that the schedule mentioned property is free from all encumbrances, claims or demands whatsoever and that the **"VENDOR"** has not done anything whereby the property may be subject to and that the property is free from attachment or any court proceedings whatsoever and the **"VENDOR"** further declares that in case of any such defect or claim arising on the property the **"VENDOR"** hereby undertakes to clear the same at {{her}} cost.

That the **"VENDOR"** assures that {{she}} will pay all taxes, rents, levies etc., due to the Government, Civic and other authorities till the day of Sale and if it transpires at any time in future that any amount is due until the day of Sale, {{she}} undertakes to clear the same and any such taxes or dues that may arise after the day of Sale, shall be payable by the **"PURCHASER"**.

The **"VENDOR"** declares that {{she}} has not entered any similar Agreement of Sale with any other person for the schedule - B mentioned property and that the schedule - B mentioned property is free from all encumbrances whatsoever.

If the **"PURCHASER"** or the **"VENDOR"** fail to perform their part of the contractual liabilities, then the **"PURCHASER"** or the **"VENDOR"** are liable to pay to the OTHER PART a mutual accepted compensation amount for their failure to fulfill their contractual liabilities.

That the **"VENDOR"** hereby agrees to handover the vacant possession of the schedule - B property mentioned hereunder to the **"PURCHASER"** on the day of execution of the Sale deed.

In case of any dispute arising between the parties with regard to any terms and conditions of this agreement or its interpretation etc., the dispute shall be referred to an Arbitrator to be mutually agreed between them.

${scheduleA}

## SCHEDULE - B

{{uds}} square feet of undivided share of land out of {{landArea}} square feet of land described in the Schedule - A above.

${flatSchedule("C")}

IN WITNESS WHEREOF the parties have signed this agreement on the day, month and year first above written.

@signatures VENDOR, PURCHASER

{{#if hasWitnesses}}

@witnesses

{{/if}}`),

  t("sale-agreement-simple", "sale-agreement", "Short form: house or land", deed("AGREEMENT OF SALE", "VENDOR", "PURCHASER", `${owns("VENDOR")}

The VENDOR agrees to sell and the PURCHASER agrees to buy the property described in Schedule - A for a total consideration of {{money:price}}.

The PURCHASER has paid {{money:advance}} as advance by {{advanceMode}}{{#if advanceRef}} No.{{advanceRef}}{{/if}}, which the VENDOR acknowledges. The balance of {{money:balance}} shall be paid at registration.

The sale shall be completed within {{period}}. The VENDOR shall hand over vacant possession on registration.

The VENDOR declares that the property is free from encumbrances, claims, attachments and court proceedings.`)),

  t("sale-deed-land", "sale-deed", "Land or independent house", deed("SALE DEED", "VENDOR", "PURCHASER", `${owns("VENDOR")}

In consideration of {{money:price}}, paid by the PURCHASER by {{advanceMode}}{{#if advanceRef}} No.{{advanceRef}}{{/if}} and received in full by the VENDOR, the VENDOR hereby sells, conveys and transfers to the PURCHASER the property described in Schedule - A, to be held absolutely and for ever.

The VENDOR has this day handed over vacant possession of the property and the original title documents to the PURCHASER.

The VENDOR assures that the property is free from all encumbrances, charges, attachments, acquisition proceedings and litigation, and shall make good any loss to the PURCHASER arising from a defect in title.

The VENDOR shall pay all taxes and dues up to this date, and the PURCHASER shall pay them thereafter. The VENDOR shall co-operate in transferring the Patta and other records to the name of the PURCHASER.

The market value of the property for stamp duty is {{money:marketValue}}.`)),

  t("sale-deed-apartment", "sale-deed", "Apartment with undivided share of land", deed("SALE DEED", "VENDOR", "PURCHASER", `${owns("VENDOR")}

In consideration of {{money:price}}, received in full by the VENDOR, the VENDOR hereby sells, conveys and transfers to the PURCHASER {{uds}} square feet of undivided share of land, described in Schedule - B, together with the flat described in Schedule - C and the right to use the common areas and facilities.

The VENDOR has this day handed over vacant possession of the flat to the PURCHASER.

The VENDOR assures that the property is free from all encumbrances, charges, attachments and litigation, and shall make good any loss arising from a defect in title.

The PURCHASER shall become a member of the flat owners' association and shall pay the maintenance charges from this date.

The market value of the property for stamp duty is {{money:marketValue}}.`, {
    schedule: `${scheduleA}

## SCHEDULE - B

{{uds}} square feet of undivided share of land out of {{landArea}} square feet described in Schedule - A.

## SCHEDULE - C

Residential Flat No.{{flatNo}} on the {{flatFloor}} floor{{#if flatBlock}} of {{flatBlock}}{{/if}}, having a built-up area of {{builtUp}} square feet{{#if parking}}, together with {{parking}}{{/if}}.`,
  })),

  t("settlement-family", "settlement-deed", "Settlement in favour of a family member", deed("SETTLEMENT DEED", "SETTLOR", "SETTLEE", `${owns("SETTLOR")}

The SETTLEE is the {{relationship}} of the SETTLOR. Out of natural love and affection, and without any money consideration, the SETTLOR hereby settles the property described in Schedule - A absolutely on the SETTLEE.

The SETTLEE accepts the settlement and has taken possession of the property.

This settlement is irrevocable. The SETTLOR has not reserved any right to cancel it or to deal with the property again.

The market value of the property is {{money:marketValue}}.`)),

  t("gift-immovable", "gift-deed", "Gift of immovable property", deed("GIFT DEED", "DONOR", "DONEE", `${owns("DONOR")}

The DONOR, of free will and without any consideration, hereby gifts the property described in Schedule - A to the DONEE, who is the {{relationship}} of the DONOR.

The DONEE accepts the gift during the lifetime of the DONOR and has taken possession of the property.

The market value of the property is {{money:marketValue}}.`)),

  t("partition-two", "partition-deed", "Partition between two co-owners", deed("PARTITION DEED", "FIRST PARTY", "SECOND PARTY", `WHEREAS the parties are co-owners of the property described in Schedule - A, {{howHeld}}.

The parties have agreed to divide the property so that each holds a separate share in absolute ownership.

The FIRST PARTY is allotted: {{firstShare}}.

The SECOND PARTY is allotted: {{secondShare}}.

Each party shall hold the allotted share absolutely, releases all claim over the other's share, and may apply for a separate Patta.

The market value of the whole property is {{money:marketValue}}.`)),

  t("release-coowner", "release-deed", "Release by a co-owner", deed("RELEASE DEED", "RELEASOR", "RELEASEE", `WHEREAS the RELEASOR and the RELEASEE are co-owners of the property described in Schedule - A, {{howHeld}}.

The RELEASOR hereby releases and relinquishes {{shareReleased}} in the property in favour of the RELEASEE, {{#if price}}in consideration of {{money:price}}, the receipt of which the RELEASOR acknowledges{{/if}}.

The RELEASEE shall hold the released share absolutely. The RELEASOR and persons claiming under the RELEASOR shall have no further claim to it.`)),

  t("mortgage-simple", "mortgage-deed", "Simple mortgage (possession stays with owner)", deed("SIMPLE MORTGAGE DEED", "MORTGAGOR", "MORTGAGEE", `${owns("MORTGAGOR")}

The MORTGAGOR has borrowed from the MORTGAGEE {{money:loanAmount}}, the receipt of which the MORTGAGOR acknowledges.

The MORTGAGOR shall repay the loan with interest at {{interestRate}} per cent per annum within {{repayment}}.

As security for repayment, the MORTGAGOR mortgages the property described in Schedule - A to the MORTGAGEE. Possession remains with the MORTGAGOR.

If the MORTGAGOR fails to repay, the MORTGAGEE may recover the amount due by sale of the property through due process of law.

On full repayment the MORTGAGEE shall execute a receipt releasing the mortgage and return the title documents.`)),

  t("lease-residential", "lease-deed", "Residential lease", deed("RESIDENTIAL LEASE DEED", "LESSOR", "LESSEE", `The LESSOR is the owner of the premises described in Schedule - A and lets them to the LESSEE for residential use.

The lease is for {{leaseMonths}} months from {{date:leaseStart}}.

The LESSEE shall pay a monthly rent of {{money:rent}} on or before the {{rentDay}} day of each month.

The LESSEE has paid an interest-free security deposit of {{money:deposit}}, refundable when the premises are handed back, after deducting unpaid rent and the cost of damage beyond normal wear.

The LESSEE shall pay electricity and water charges, keep the premises in good condition, and shall not sub-let or alter them without the LESSOR's written consent.

Either party may end the lease by giving {{noticePeriod}} notice in writing.`, {
    schedule: `## SCHEDULE - PREMISES

{{#if hasFlat}}Flat No.{{flatNo}} on the {{flatFloor}} floor, {{/if}}Plot No.{{plotNo}}, {{street}}, {{locality}}, {{city}}, {{district}} District.`,
  })),

  t("poa-property", "power-of-attorney", "Special power of attorney for a property", `# SPECIAL POWER OF ATTORNEY

This Power of Attorney is executed at {{place}} on this {{longdate:date}} by {{party:vendor}}, hereinafter called the **"PRINCIPAL"**, in favour of {{party:buyer}}, hereinafter called the **"AGENT"**.

The PRINCIPAL is the owner of the property described in the Schedule and is unable to attend to its affairs in person. The PRINCIPAL appoints the AGENT to do the following acts in the PRINCIPAL's name, limited to that property:

{{powers}}

The AGENT has no power to sell, mortgage, gift or otherwise transfer the property unless that power is expressly written above.

This power remains in force until {{validUntil}}, unless the PRINCIPAL revokes it earlier in writing. The PRINCIPAL ratifies all lawful acts done by the AGENT within these powers.

${scheduleA.replace("SCHEDULE - A", "SCHEDULE")}

@signatures PRINCIPAL, AGENT

{{#if hasWitnesses}}

@witnesses

{{/if}}`),

  t("rectification-general", "rectification-deed", "Correction of a registered document", deed("RECTIFICATION DEED", "FIRST PARTY", "SECOND PARTY", `WHEREAS the parties executed a {{originalType}} on {{date:originalDate}}, registered as Document No.{{originalDocNo}} of {{originalYear}} in the office of the Sub-Registrar, {{originalSro}}.

An error has been noticed in that document. It reads: {{wrongText}}

It shall be read as: {{correctText}}

The parties confirm that this correction does not change the parties, the consideration or the property conveyed, and that all other terms of the original document remain in force.`)),

  t("cancellation-general", "cancellation-deed", "Cancellation of a registered document", deed("CANCELLATION DEED", "FIRST PARTY", "SECOND PARTY", `WHEREAS the parties executed a {{originalType}} on {{date:originalDate}}, registered as Document No.{{originalDocNo}} of {{originalYear}} in the office of the Sub-Registrar, {{originalSro}}.

The parties have mutually agreed to cancel that document for the following reason: {{cancelReason}}

The document is hereby cancelled, and the parties are restored to the position they held before it. Any amount to be returned under this cancellation is {{money:refund}}.

Neither party shall have any further claim against the other under the cancelled document.`)),
];
