// Tamil. One "English|தமிழ்" pair per line, so a reviewer can correct wording without touching code.
// Names of people, organisations, places and record IDs are intentionally left as they are.
const entries = `
Transaction data room|பரிவர்த்தனை ஆவண அறை
Demonstration only: there is no sign-in or file storage yet, so these permissions do not protect real documents.|செயல்விளக்கம் மட்டுமே: உள்நுழைவும் கோப்புச் சேமிப்பும் இன்னும் இல்லாததால், இந்த அனுமதிகள் உண்மையான ஆவணங்களைப் பாதுகாக்காது.
Data room|ஆவண அறை
Create data room|ஆவண அறை உருவாக்கு
Name of the new data room|புதிய ஆவண அறையின் பெயர்
Purpose|நோக்கம்
Open data room|திறந்துள்ளது
Participants|பங்கேற்பாளர்கள்
Participant name|பங்கேற்பாளர் பெயர்
Participant view|பங்கேற்பாளர் பார்வை
Add participant|பங்கேற்பாளரைச் சேர்
Access until|அனுமதி முடியும் நாள்
No expiry|காலாவதி இல்லை
Access expired|அனுமதி காலாவதியானது
View as|அவர் பார்வையில் காண்
Remove|நீக்கு
Remove this participant?|இந்தப் பங்கேற்பாளரை நீக்கவா?
No invitation is sent. Email is not connected.|அழைப்பு எதுவும் அனுப்பப்படாது. மின்னஞ்சல் இணைக்கப்படவில்லை.
Documents and permissions|ஆவணங்களும் அனுமதிகளும்
List document|ஆவணத்தைப் பட்டியலிடு
No document listed yet. Nothing is shared until you give permission.|ஆவணம் எதுவும் இன்னும் பட்டியலில் இல்லை. அனுமதி அளிக்கும் வரை எதுவும் பகிரப்படாது.
No access|அனுமதி இல்லை
Preview only|பார்வை மட்டும்
Preview and download|பார்வையும் பதிவிறக்கமும்
Preview|முன்பார்வை
Only the documents shared with this participant appear here.|இந்தப் பங்கேற்பாளருடன் பகிர்ந்த ஆவணங்கள் மட்டுமே இங்கு தோன்றும்.
Nothing is shared with this participant.|இந்தப் பங்கேற்பாளருடன் எதுவும் பகிரப்படவில்லை.
No file is stored yet, so there is nothing to show or download. This is where the watermarked document will appear.|கோப்பு இன்னும் சேமிக்கப்படாததால் காட்டவோ பதிவிறக்கவோ எதுவும் இல்லை. நீர்க்குறியிட்ட ஆவணம் இங்கு தோன்றும்.
Document request checklist|கோரிய ஆவணப் பட்டியல்
Document needed|தேவைப்படும் ஆவணம்
Request document|ஆவணம் கோரு
Answer with|பதிலாக இணை
Received|பெறப்பட்டது
Comments|கருத்துகள்
Comment|கருத்து
Add comment|கருத்தைச் சேர்
About|எது குறித்து
Whole transaction|முழுப் பரிவர்த்தனை
Access history|அணுகல் வரலாறு
Close transaction|பரிவர்த்தனையை முடி
Close the transaction? Participants lose access and nothing more can be changed.|பரிவர்த்தனையை முடிக்கவா? பங்கேற்பாளர்களின் அனுமதி நீங்கும்; பிறகு எதையும் மாற்ற முடியாது.
Data room created|ஆவண அறை உருவாக்கப்பட்டது
Participant added|பங்கேற்பாளர் சேர்க்கப்பட்டார்
Participant removed|பங்கேற்பாளர் நீக்கப்பட்டார்
Document listed|ஆவணம் பட்டியலிடப்பட்டது
Permission changed|அனுமதி மாற்றப்பட்டது
Document requested|ஆவணம் கோரப்பட்டது
Request answered|கோரிக்கைக்குப் பதிலளிக்கப்பட்டது
Comment added|கருத்து சேர்க்கப்பட்டது
Document previewed|ஆவணம் பார்க்கப்பட்டது
Transaction closed|பரிவர்த்தனை முடிந்தது
Property owner|சொத்து உரிமையாளர்
Buyer|வாங்குபவர்
Seller|விற்பவர்
Authorized representative|அங்கீகரிக்கப்பட்ட பிரதிநிதி
Purchase|கொள்முதல்
Lease|குத்தகை
Development|மேம்பாடு
Land acquisition|நிலம் கையகப்படுத்தல்
Name the data room|ஆவண அறைக்குப் பெயரிடவும்
Choose the purpose|நோக்கத்தைத் தேர்ந்தெடுக்கவும்
Data room not found|ஆவண அறை காணப்படவில்லை
Participant not found|பங்கேற்பாளர் காணப்படவில்லை
The data room is closed|ஆவண அறை மூடப்பட்டுள்ளது
This participant's access has expired|இந்தப் பங்கேற்பாளரின் அனுமதி காலாவதியானது
Enter the participant's name|பங்கேற்பாளர் பெயரைத் தரவும்
Choose a role|பங்கைத் தேர்ந்தெடுக்கவும்
Enter a valid expiry date|சரியான காலாவதி நாளைத் தரவும்
Name the document|ஆவணத்தைக் குறிப்பிடவும்
Choose a participant and a document|பங்கேற்பாளரையும் ஆவணத்தையும் தேர்ந்தெடுக்கவும்
Choose the permission|அனுமதியைத் தேர்ந்தெடுக்கவும்
Say which document is needed|எந்த ஆவணம் தேவை எனக் குறிப்பிடவும்
Choose the document that answers the request|கோரிக்கைக்குரிய ஆவணத்தைத் தேர்ந்தெடுக்கவும்
Write a comment|கருத்தை எழுதவும்
This document is not shared with this participant|இந்த ஆவணம் இவருடன் பகிரப்படவில்லை
Property Passport|சொத்துக் கடவுச்சீட்டு
Digital Property Passport|மின்னணுச் சொத்துக் கடவுச்சீட்டு
Open Property Passport|சொத்துக் கடவுச்சீட்டைத் திற
Recorded status|பதிவு செய்யப்பட்ட நிலை
Information completeness|தகவல் முழுமை
Open title observations|திறந்த உரிமை ஆவணக் குறிப்புகள்
Latest activity|அண்மைச் செயல்பாடு
Upcoming actions|அடுத்த நடவடிக்கைகள்
SAMPLE PROPERTY|மாதிரிச் சொத்து
This is a consolidated record kept by LandIntel. It is not a government ownership record, a legal opinion or a certificate.|இது LandIntel பராமரிக்கும் தொகுப்புப் பதிவு. இது அரசின் உரிமைப் பதிவோ, சட்டக் கருத்தோ, சான்றிதழோ அல்ல.
Prepared on|தயாரித்த நாள்
sections have recorded information. This does not measure legal soundness.|பிரிவுகளில் பதிவுத் தகவல் உள்ளது. இது சட்ட ரீதியான வலிமையை அளவிடாது.
Title observations|உரிமை ஆவணக் குறிப்புகள்
Deed drafts prepared|தயாரித்த பத்திர வரைவுகள்
Drafts are not executed or registered documents.|வரைவுகள் நிறைவேற்றப்பட்ட அல்லது பதிவு செய்த ஆவணங்கள் அல்ல.
Verification history|சரிபார்ப்பு வரலாறு
Recorded title chain|பதிவு செய்த உரிமைத் தொடர்
＋ Add ownership transfer|＋ உரிமை மாற்றத்தைச் சேர்
Add ownership transfer|உரிமை மாற்றத்தைச் சேர்
Record transfer|மாற்றத்தைப் பதிவு செய்
Oldest first. There is no sign-in yet, so names are not verified.|பழையது முதலில். உள்நுழைவு இன்னும் இல்லாததால் பெயர்கள் சரிபார்க்கப்படுவதில்லை.
Entries are lost when the page is reloaded.|பக்கத்தை மீண்டும் ஏற்றினால் பதிவுகள் அழியும்.
No ownership transfer has been recorded.|உரிமை மாற்றம் எதுவும் பதிவு செய்யப்படவில்லை.
Withdrawn entries|திரும்பப் பெற்ற பதிவுகள்
For professional review; not a finding on title|வல்லுநர் ஆய்வுக்கு; உரிமை குறித்த முடிவு அல்ல
The checks found nothing to raise. This does not clear the title.|சோதனைகளில் குறிப்பிட எதுவும் இல்லை. இது உரிமையைத் தெளிவானது எனச் சான்றளிக்காது.
Owners and relationships|உரிமையாளர்களும் தொடர்புகளும்
People, documents and other properties|நபர்கள், ஆவணங்கள், பிற சொத்துகள்
Person|நபர்
Position|நிலை
Acquired by|பெற்ற ஆவணம்
Transferred by|மாற்றிய ஆவணம்
Other properties|பிற சொத்துகள்
Current holder|தற்போதைய உரிமையாளர்
Earlier owner|முந்தைய உரிமையாளர்
Dispute|மறுப்புத் தெரிவி
Withdraw|திரும்பப் பெறு
Confirm|உறுதிசெய்
Note|குறிப்பு
Reason|காரணம்
Saved.|சேமிக்கப்பட்டது.
Type of instrument|ஆவண வகை
Previous owner (separate several with ;)|முந்தைய உரிமையாளர் (பலர் எனில் ; இட்டுப் பிரிக்கவும்)
New owner (separate several with ;)|புதிய உரிமையாளர் (பலர் எனில் ; இட்டுப் பிரிக்கவும்)
Date of transfer|மாற்றிய நாள்
Registration office|பதிவு அலுவலகம்
Supporting document|ஆதார ஆவணம்
Recorded by|பதிவு செய்தவர்
Checked by|சரிபார்த்தவர்
SAMPLE DATA: the cards below are not recorded information|மாதிரித் தரவு: கீழே உள்ள அட்டைகள் பதிவு செய்த தகவல் அல்ல
Settlement deed|செட்டில்மென்ட் பத்திரம்
Gift deed|தானப் பத்திரம்
Inheritance|வாரிசுரிமை
Release deed|விடுதலைப் பத்திரம்
Other instrument|பிற ஆவணம்
Partially verified|பகுதியளவு சரிபார்க்கப்பட்டது
Pending verification|சரிபார்ப்பு நிலுவை
Adverse finding|பாதகமான கண்டுபிடிப்பு
Disputed|மறுப்புள்ளது
Withdrawn|திரும்பப் பெறப்பட்டது
Recorded|பதிவு செய்யப்பட்டது
Ownership and title|உரிமையும் உரிமை ஆவணமும்
Parent documents|தாய்ப் பத்திரங்கள்
Current documents|தற்போதைய ஆவணங்கள்
Encumbrance records|வில்லங்கப் பதிவுகள்
Survey details|நில அளவை விவரங்கள்
Approvals|அனுமதிகள்
New owner|புதிய உரிமையாளர்
Subdivision number|உட்பிரிவு எண்
Latest holder in the recorded chain|பதிவுத் தொடரில் கடைசி உரிமையாளர்
Transfers recorded|பதிவான மாற்றங்கள்
Transfers verified|சரிபார்த்த மாற்றங்கள்
As entered at registration. Not yet checked against revenue records.|பதிவின்போது உள்ளிட்டபடி. வருவாய்ப் பதிவுகளுடன் இன்னும் சரிபார்க்கப்படவில்லை.
No parent document is recorded.|தாய்ப் பத்திரம் பதிவாகவில்லை.
Document files are not stored yet.|ஆவணக் கோப்புகள் இன்னும் சேமிக்கப்படுவதில்லை.
No encumbrance certificate has been recorded.|வில்லங்கச் சான்றிதழ் பதிவாகவில்லை.
No legal due diligence report.|சட்ட ஆய்வு அறிக்கை இல்லை.
No valuation report.|மதிப்பீட்டு அறிக்கை இல்லை.
No survey result has been recorded.|நில அளவை முடிவு பதிவாகவில்லை.
No court record search has been recorded.|நீதிமன்றப் பதிவுத் தேடல் பதிவாகவில்லை.
No approval record has been recorded.|அனுமதிப் பதிவு எதுவும் இல்லை.
Record how the current owner acquired the property|தற்போதைய உரிமையாளர் சொத்தைப் பெற்ற விதத்தைப் பதிவு செய்க
Have the recorded transfers verified|பதிவான மாற்றங்களைச் சரிபார்க்கச் செய்க
Resolve the title observations|உரிமை ஆவணக் குறிப்புகளைத் தீர்க்கவும்
Prepare a legal due diligence report|சட்ட ஆய்வு அறிக்கை தயாரிக்கவும்
Prepare a valuation report|மதிப்பீட்டு அறிக்கை தயாரிக்கவும்
Names differ slightly between documents|ஆவணங்களில் பெயர்கள் சிறிது வேறுபடுகின்றன
A transfer is dated before the transferor acquired the property|மாற்றுபவர் சொத்தைப் பெறும் முன்னரே மாற்றிய நாள் உள்ளது
No parent document shows how the transferor acquired the property|மாற்றியவர் சொத்தைப் பெற்றதற்கான தாய்ப் பத்திரம் இல்லை
The same owner transfers again; check the shares|அதே உரிமையாளர் மீண்டும் மாற்றுகிறார்; பங்குகளைச் சரிபார்க்கவும்
The extent transferred is larger than the extent received|பெற்ற அளவைவிட மாற்றிய அளவு அதிகம்
Survey number differs from the property record|சர்வே எண் சொத்துப் பதிவுடன் வேறுபடுகிறது
Entry is not yet verified|பதிவு இன்னும் சரிபார்க்கப்படவில்லை
Entry is disputed|பதிவு மறுக்கப்பட்டுள்ளது
The registered owner is not the latest holder in the recorded chain|பதிவு செய்த உரிமையாளர் தொடரின் கடைசி உரிமையாளர் அல்ல
Choose the type of instrument|ஆவண வகையைத் தேர்ந்தெடுக்கவும்
Name both the previous owner and the new owner|முந்தைய, புதிய உரிமையாளர் இருவரின் பெயரையும் தரவும்
Enter the date of the transfer; it cannot be in the future|மாற்றிய நாளைத் தரவும்; அது எதிர்காலத்தில் இருக்கக் கூடாது
Name the supporting document|ஆதார ஆவணத்தைக் குறிப்பிடவும்
The extent must be a number above zero|அளவு பூஜ்ஜியத்திற்கு மேற்பட்ட எண்ணாக இருக்க வேண்டும்
Choose a decision|முடிவைத் தேர்ந்தெடுக்கவும்
That step is not allowed for this entry's status|இந்தப் பதிவின் நிலையில் அந்தச் செயல் அனுமதியில்லை
Someone other than the person who recorded the entry must check it|பதிவு செய்தவர் அல்லாத ஒருவர் சரிபார்க்க வேண்டும்
Give the reason|காரணத்தைத் தரவும்
Ownership entry not found|உரிமைப் பதிவு காணப்படவில்லை
Undivided share with builder (2012 format)|கட்டுநருடன் பிரிபடாத பங்கு (2012 வடிவம்)
Short form: house or land|சுருக்க வடிவம்: வீடு அல்லது நிலம்
Land or independent house|நிலம் அல்லது தனி வீடு
Apartment with undivided share of land|பிரிபடாத நிலப் பங்குடன் அடுக்குமாடி வீடு
Settlement in favour of a family member|குடும்ப உறுப்பினருக்கான செட்டில்மென்ட்
Gift of immovable property|அசையாச் சொத்து தானம்
Partition between two co-owners|இரு கூட்டு உரிமையாளர்களுக்கிடையே பாகப்பிரிவினை
Release by a co-owner|கூட்டு உரிமையாளர் விடுதலை
Simple mortgage (possession stays with owner)|எளிய அடமானம் (சுவாதீனம் உரிமையாளரிடம்)
Residential lease|குடியிருப்புக் குத்தகை
Special power of attorney for a property|ஒரு சொத்துக்கான தனி அதிகாரப் பத்திரம்
Correction of a registered document|பதிவு செய்த ஆவணத்தில் திருத்தம்
Cancellation of a registered document|பதிவு செய்த ஆவணத்தை ரத்து செய்தல்
Date of document|ஆவண நாள்
Sale terms|விற்பனை நிபந்தனைகள்
How the first party got the property|முதல் தரப்பினருக்குச் சொத்து வந்த விதம்
Deeds & Documents|பத்திரங்கள் & ஆவணங்கள்
Draft a document|ஆவணம் தயாரி
Choose the document and template, fill in the details, check the preview and print.|ஆவணத்தையும் வார்ப்புருவையும் தேர்ந்து, விவரங்களை நிரப்பி, முன்பார்வையைச் சரிபார்த்து அச்சிடுக.
Document type|ஆவண வகை
Template|வார்ப்புரு
Copy and edit template|வார்ப்புருவை நகலெடுத்துத் திருத்து
Edit template|வார்ப்புருவைத் திருத்து
Delete template|வார்ப்புருவை நீக்கு
Delete this template?|இந்த வார்ப்புருவை நீக்கவா?
Template name|வார்ப்புருவின் பெயர்
Wording|வாசகம்
Save template|வார்ப்புருவைச் சேமி
Template saved.|வார்ப்புரு சேமிக்கப்பட்டது.
Template deleted.|வார்ப்புரு நீக்கப்பட்டது.
Document details saved.|ஆவண விவரங்கள் சேமிக்கப்பட்டன.
Include in the document|ஆவணத்தில் சேர்
Leave a blank line between paragraphs. Details go in double braces and appear in the form:|பத்திகளுக்கிடையே ஒரு வெற்று வரி விடவும். இரட்டை அடைப்புக்குள் உள்ள விவரங்கள் படிவத்தில் தோன்றும்:
This is a draft. Have an advocate or deed writer check the wording, stamp duty and registration before signing.|இது ஒரு வரைவு. கையெழுத்திடும் முன் வாசகம், முத்திரைத் தீர்வை, பதிவு ஆகியவற்றை வழக்கறிஞர் அல்லது பத்திர எழுத்தரிடம் சரிபார்க்கவும்.
Unknown document type|அறியாத ஆவண வகை
Name the template|வார்ப்புருவுக்குப் பெயரிடுக
The template is empty|வார்ப்புரு காலியாக உள்ளது
The template is too long|வார்ப்புரு மிக நீளமாக உள்ளது
Only your own templates can be changed|நீங்கள் உருவாக்கிய வார்ப்புருக்களை மட்டுமே மாற்றலாம்
Agreement of Sale|விற்பனை ஒப்பந்தம்
Settlement Deed|செட்டில்மென்ட் பத்திரம்
Gift Deed|தானப் பத்திரம்
Partition Deed|பாகப்பிரிவினைப் பத்திரம்
Release Deed|விடுதலைப் பத்திரம்
Mortgage Deed|அடமானப் பத்திரம்
Lease Deed|குத்தகைப் பத்திரம்
Rectification Deed|பிழைத்திருத்தப் பத்திரம்
Cancellation Deed|ரத்துப் பத்திரம்
Other terms|பிற நிபந்தனைகள்
Other details|பிற விவரங்கள்
Document being corrected or cancelled|திருத்தப்படும் அல்லது ரத்தாகும் ஆவணம்
Market value (Rs.)|சந்தை மதிப்பு (ரூ.)
Relationship to the first party|முதல் தரப்பினருடன் உறவு
How the property is jointly held|சொத்து கூட்டாக உள்ள விதம்
Share allotted to the first party|முதல் தரப்பினருக்கான பங்கு
Share allotted to the second party|இரண்டாம் தரப்பினருக்கான பங்கு
Share being released|விடுவிக்கப்படும் பங்கு
Loan amount (Rs.)|கடன் தொகை (ரூ.)
Interest rate (% a year)|வட்டி விகிதம் (ஆண்டுக்கு %)
Repayment period|திருப்பிச் செலுத்தும் காலம்
Monthly rent (Rs.)|மாத வாடகை (ரூ.)
Security deposit (Rs.)|முன்வைப்புத் தொகை (ரூ.)
Lease start date|குத்தகை தொடங்கும் நாள்
Lease period (months)|குத்தகைக் காலம் (மாதங்கள்)
Rent due by day of month|வாடகை செலுத்த வேண்டிய தேதி
Notice period|முன்னறிவிப்புக் காலம்
Powers given to the agent|முகவருக்கு வழங்கும் அதிகாரங்கள்
Power valid until|அதிகாரம் செல்லும் காலம்
Type of original document|மூல ஆவண வகை
Date of original document|மூல ஆவண நாள்
Original document number|மூல ஆவண எண்
Original document year|மூல ஆவண ஆண்டு
Original Sub-Registrar office|மூலப் பதிவு அலுவலகம்
Wording that is wrong|தவறான வாசகம்
Correct wording|சரியான வாசகம்
Reason for cancellation|ரத்துக்கான காரணம்
Amount to be returned (Rs.)|திருப்பித் தர வேண்டிய தொகை (ரூ.)
First party: Vendor|முதல் தரப்பு: விற்பவர்
Second party: Purchaser|இரண்டாம் தரப்பு: வாங்குபவர்
First party: Settlor|முதல் தரப்பு: செட்டில்மென்ட் எழுதிக்கொடுப்பவர்
Second party: Settlee|இரண்டாம் தரப்பு: செட்டில்மென்ட் பெறுபவர்
First party: Donor|முதல் தரப்பு: தானம் அளிப்பவர்
Second party: Donee|இரண்டாம் தரப்பு: தானம் பெறுபவர்
First party: First party|முதல் தரப்பு: முதல் தரப்பு
Second party: Second party|இரண்டாம் தரப்பு: இரண்டாம் தரப்பு
First party: Releasor|முதல் தரப்பு: விடுதலை எழுதிக்கொடுப்பவர்
Second party: Releasee|இரண்டாம் தரப்பு: விடுதலை பெறுபவர்
First party: Mortgagor|முதல் தரப்பு: அடமானம் வைப்பவர்
Second party: Mortgagee|இரண்டாம் தரப்பு: அடமானம் பெறுபவர்
First party: Lessor|முதல் தரப்பு: குத்தகைக்கு விடுபவர்
Second party: Lessee|இரண்டாம் தரப்பு: குத்தகைக்கு எடுப்பவர்
First party: Principal|முதல் தரப்பு: அதிகாரம் அளிப்பவர்
Second party: Agent|இரண்டாம் தரப்பு: அதிகாரம் பெறுபவர்
No source document is referenced.|எந்த ஆவணமும் மேற்கோள் காட்டப்படவில்லை.
Report Builder|அறிக்கை உருவாக்கி
Open Report Builder|அறிக்கை உருவாக்கியைத் திற
Choose a template, check the preview, send it for review and finalize it.|வார்ப்புருவைத் தேர்ந்து, முன்பார்வையைச் சரிபார்த்து, ஆய்வுக்கு அனுப்பி, இறுதி செய்க.
Saved reports|சேமித்த அறிக்கைகள்
New report|புதிய அறிக்கை
This version keeps reports only until the page is reloaded.|இந்தப் பதிப்பில் பக்கத்தை மீண்டும் ஏற்றும் வரை மட்டுமே அறிக்கைகள் இருக்கும்.
Report details|அறிக்கை விவரங்கள்
Report template|அறிக்கை வார்ப்புரு
Report title|அறிக்கைத் தலைப்பு
Sections to include|சேர்க்க வேண்டிய பகுதிகள்
always included|எப்போதும் சேரும்
Source documents to reference|மேற்கோள் காட்டும் ஆவணங்கள்
No documents are recorded for this property.|இந்தச் சொத்துக்கு ஆவணங்கள் பதிவாகவில்லை.
Opinion or final observations|கருத்து அல்லது இறுதிக் குறிப்புகள்
Assumptions|அனுமானங்கள்
Additional limitations|கூடுதல் வரம்புகள்
Revision notes|திருத்தக் குறிப்புகள்
Review and approval|ஆய்வும் ஒப்புதலும்
Your name|உங்கள் பெயர்
Reviewer|ஆய்வாளர்
Reviewer comment|ஆய்வாளர் கருத்து
Why is a revision needed?|திருத்தம் ஏன் தேவை?
Assigned reviewer|ஒதுக்கப்பட்ட ஆய்வாளர்
Save draft|வரைவைச் சேமி
Submit for review|ஆய்வுக்கு அனுப்பு
Approve|ஒப்புதல் அளி
Request changes|திருத்தம் கோரு
Finalize|இறுதி செய்
Start a new revision|புதிய பதிப்பைத் தொடங்கு
There is no sign-in yet, so names are not verified.|உள்நுழைவு வசதி இன்னும் இல்லை; எனவே பெயர்கள் சரிபார்க்கப்படுவதில்லை.
Finalize this report? It cannot be edited afterwards.|இந்த அறிக்கையை இறுதி செய்யவா? பின்னர் திருத்த முடியாது.
Submitted for review.|ஆய்வுக்கு அனுப்பப்பட்டது.
Draft saved.|வரைவு சேமிக்கப்பட்டது.
Report approved.|அறிக்கைக்கு ஒப்புதல் அளிக்கப்பட்டது.
Sent back for changes.|திருத்தத்திற்காகத் திருப்பி அனுப்பப்பட்டது.
Report finalized.|அறிக்கை இறுதி செய்யப்பட்டது.
New revision created.|புதிய பதிப்பு உருவாக்கப்பட்டது.
Choose a report template|அறிக்கை வார்ப்புருவைத் தேர்வு செய்க
Enter your name|உங்கள் பெயரை உள்ளிடுக
Choose a reviewer|ஆய்வாளரைத் தேர்வு செய்க
The reviewer must be someone other than the author|ஆய்வாளர் ஆசிரியரைத் தவிர வேறொருவராக இருக்க வேண்டும்
Only the assigned reviewer can decide|ஒதுக்கப்பட்ட ஆய்வாளர் மட்டுமே முடிவு செய்ய முடியும்
Say what needs to change|என்ன திருத்த வேண்டும் என்று குறிப்பிடுக
Say why a revision is needed|திருத்தம் ஏன் தேவை என்று குறிப்பிடுக
This report can no longer be edited|இந்த அறிக்கையை இனி திருத்த முடியாது
Report not found|அறிக்கை கிடைக்கவில்லை
That step is not allowed for this report's status|இந்த நிலையில் உள்ள அறிக்கைக்கு அந்தச் செயல் அனுமதிக்கப்படாது
Only a finalized report can be revised|இறுதி செய்த அறிக்கையை மட்டுமே திருத்தப் பதிப்பாக்கலாம்
A revision of this report already exists|இந்த அறிக்கைக்கு ஏற்கெனவே திருத்தப் பதிப்பு உள்ளது
Reports created for this property|இந்தச் சொத்துக்கு உருவாக்கிய அறிக்கைகள்
Reports from Report Builder|அறிக்கை உருவாக்கியின் அறிக்கைகள்
Revision|பதிப்பு
Changes requested|திருத்தம் கோரப்பட்டது
Approved|ஒப்புதல் அளிக்கப்பட்டது
Finalized|இறுதி செய்யப்பட்டது
Superseded|மாற்றப்பட்டது
Property identification|சொத்து அடையாளம்
Ownership details|உடைமை விவரங்கள்
Ownership verification|உடைமைச் சரிபார்ப்பு
Title chain|உரிமைச் சங்கிலி
Parent document references|மூலப் பத்திரக் குறிப்புகள்
Sale deed details|விற்பனைப் பத்திர விவரங்கள்
Document register|ஆவணப் பதிவேடு
Encumbrance details|வில்லங்க விவரங்கள்
EC period covered|வில்லங்கச் சான்றிதழ் காலம்
Registered transactions|பதிவான பரிவர்த்தனைகள்
Release deeds|விடுதலைப் பத்திரங்கள்
Missing documents|விடுபட்ட ஆவணங்கள்
Document verification status|ஆவணச் சரிபார்ப்பு நிலை
Legal observations|சட்டக் குறிப்புகள்
Title-related risks|உரிமை சார்ந்த இடர்கள்
Legal reviewer comments|சட்ட ஆய்வாளர் கருத்துகள்
Final legal opinion|இறுதிச் சட்டக் கருத்து
Land measurements and built-up area|நில அளவுகளும் கட்டடப் பரப்பும்
Location information|இடத் தகவல்
Property condition|சொத்தின் நிலை
Comparable transactions|ஒப்பீட்டுப் பரிவர்த்தனைகள்
Valuation methodology|மதிப்பீட்டு முறை
Valuation assumptions|மதிப்பீட்டு அனுமானங்கள்
Valuer details|மதிப்பீட்டாளர் விவரங்கள்
Valuation summary|மதிப்பீட்டுச் சுருக்கம்
GIS and survey information|GIS & நில அளவைத் தகவல்
Risk analysis|இடர் பகுப்பாய்வு
Approvals and compliance|ஒப்புதல்களும் இணக்கமும்
Verification status|சரிபார்ப்பு நிலை
Compliance status|இணக்க நிலை
Final observations|இறுதிக் குறிப்புகள்
Scope and limitations|எல்லையும் வரம்புகளும்
Reports should use the latest approved data and preserve the exact source records, reviewer approvals, report version and issue date.|அறிக்கைகள் கடைசியாக ஒப்புதல் பெற்ற தகவலைப் பயன்படுத்த வேண்டும்; சரியான மூலப் பதிவுகள், ஒப்புதல்கள், பதிப்பு மற்றும் வழங்கிய நாள் பாதுகாக்கப்பட வேண்டும்.
Service requests for eligible revenue-record processes. The portal coordinates document preparation and application tracking; issuance or mutation remains with the competent revenue authority.|தகுதியுள்ள வருவாய்ப் பதிவுப் பணிகளுக்கான சேவைக் கோரிக்கைகள். ஆவணத் தயாரிப்பையும் விண்ணப்பக் கண்காணிப்பையும் தளம் ஒருங்கிணைக்கிறது; பட்டா வழங்கலும் மாற்றமும் உரிய வருவாய்த் துறையின் பொறுப்பு.
Select the instrument required. Drafts should be prepared or reviewed by an authorized deed writer / advocate, with stamp duty, registration requirements and local practice validated before execution.|தேவையான பத்திர வகையைத் தேர்வு செய்க. அங்கீகாரம் பெற்ற பத்திர எழுத்தர் அல்லது வழக்கறிஞர் வரைவைத் தயாரிக்க அல்லது ஆய்வு செய்ய வேண்டும்; நிறைவேற்றுவதற்கு முன் முத்திரைத் தீர்வை, பதிவுத் தேவைகள், உள்ளூர் நடைமுறை ஆகியவை சரிபார்க்கப்பட வேண்டும்.
Issued reports should be immutable. Corrections create a new version with a revision reason and full audit history.|வழங்கிய அறிக்கைகளை மாற்றக்கூடாது. திருத்தம் என்றால் காரணத்துடன் புதிய பதிப்பும் முழுத் தணிக்கை வரலாறும் தேவை.
Required next action|அடுத்து செய்ய வேண்டியது
Issued date|வழங்கிய நாள்
Switching property loads its own record and tabs|சொத்தை மாற்றினால் அதன் பதிவுகளும் தாவல்களும் ஏற்றப்படும்
The service request will inherit verified property particulars and linked source documents, then ask for missing party or transaction details.|சேவைக் கோரிக்கை சரிபார்த்த சொத்து விவரங்களையும் இணைந்த மூல ஆவணங்களையும் எடுத்துக்கொண்டு, விடுபட்ட தரப்பினர் அல்லது பரிவர்த்தனை விவரங்களைக் கேட்கும்.
Continue|தொடர்க
Sale Agreements|விற்பனை ஒப்பந்தங்கள்
Sale agreement|விற்பனை ஒப்பந்தம்
Fill in the details, check the preview, correct it and print.|விவரங்களை நிரப்பி, முன்பார்வையைச் சரிபார்த்து, திருத்தி அச்சிடுக.
Paper size|தாள் அளவு
Stamp space on page 1 (mm)|முதல் பக்கத்தில் முத்திரைத்தாள் இடம் (மி.மீ)
Save details|விவரங்களைச் சேமி
Edit text directly|வாசகத்தை நேரடியாகத் திருத்து
Finish editing text|திருத்தத்தை முடி
Discard text changes|வாசகத் திருத்தங்களை நீக்கு
Print / Save as PDF|அச்சிடு / PDF ஆகச் சேமி
Check before printing|அச்சிடும் முன் சரிபார்க்கவும்
Text changes are not saved. Print before leaving this page. The form is locked until you discard them.|வாசகத் திருத்தங்கள் சேமிக்கப்படாது. பக்கத்தை விட்டு வெளியேறும் முன் அச்சிடவும். திருத்தங்களை நீக்கும் வரை படிவம் பூட்டப்பட்டிருக்கும்.
The scanned pages give two Patta numbers: 3227 in the recital and 1073 in Schedule A. This draft uses 3227. Please confirm.|ஸ்கேன் செய்த பக்கங்களில் இரண்டு பட்டா எண்கள் உள்ளன: முகப்புரையில் 3227, அட்டவணை A-இல் 1073. இந்த வரைவில் 3227 பயன்படுத்தப்பட்டுள்ளது. உறுதிப்படுத்தவும்.
Agreement details saved.|ஒப்பந்த விவரங்கள் சேமிக்கப்பட்டன.
Include in the agreement|ஒப்பந்தத்தில் சேர்
Still blank|இன்னும் நிரப்பப்படாதவை
The advance is more than the sale price.|முன்பணம் விற்பனைத் தொகையை விட அதிகம்.
The undivided share is larger than the land extent.|பிரிபடாத பங்கு நிலப் பரப்பை விட அதிகம்.
The side measurements do not agree with the land extent.|பக்க அளவுகள் நிலப் பரப்புடன் பொருந்தவில்லை.
The site is called vacant, but a building is listed on it.|மனை காலி எனக் குறிப்பிடப்பட்டுள்ளது, ஆனால் அதில் கட்டடம் பதிவாகியுள்ளது.
Add the flat number and built-up area for Schedule C.|அட்டவணை C-க்கு குடியிருப்பு எண்ணையும் கட்டடப் பரப்பையும் சேர்க்கவும்.
Agreement date|ஒப்பந்த நாள்
Place of execution|ஆவணம் எழுதும் இடம்
Vendor name|விற்பவர் பெயர்
Purchaser name|வாங்குபவர் பெயர்
Undivided share|பிரிபடாத பங்கு
Total sale price|மொத்த விற்பனைத் தொகை
Execution|ஆவண நிறைவேற்றம்
Vendor (seller)|விற்பவர்
Power of Attorney|பொது அதிகாரப் பத்திரம்
Purchaser (buyer)|வாங்குபவர்
Property (Schedule A)|சொத்து (அட்டவணை A)
How the vendor got the property|விற்பவருக்குச் சொத்து கிடைத்த விதம்
Boundaries|எல்லைகள்
Measurements (feet)|அளவுகள் (அடி)
Sale terms (Schedule B)|விற்பனை நிபந்தனைகள் (அட்டவணை B)
Builder|கட்டுநர்
Apartment (Schedule C)|அடுக்குமாடிக் குடியிருப்பு (அட்டவணை C)
Witnesses|சாட்சிகள்
Title|அடைமொழி
Full name|முழுப் பெயர்
Relation|உறவுமுறை
Name of father or husband|தந்தை அல்லது கணவர் பெயர்
Age|வயது
Refer to vendor as|விற்பவரைக் குறிக்கும் சொல்
Power of Attorney date|அதிகாரப் பத்திர நாள்
Document number|ஆவண எண்
Year|ஆண்டு
Book|புத்தகம்
Sub-Registrar office|சார் பதிவாளர் அலுவலகம்
Description of site|மனை விளக்கம்
Plot number|மனை எண்
Street|தெரு
Locality|பகுதி
City|நகரம்
Land extent (sq.ft)|நிலப் பரப்பு (ச.அடி)
Building on the land|நிலத்தில் உள்ள கட்டடம்
Old survey number|பழைய சர்வே எண்
New sub-division survey number|புதிய உட்பிரிவு சர்வே எண்
Patta number|பட்டா எண்
Previous owner relation|முந்தைய உரிமையாளரின் உறவுமுறை
Sale deed document number|விற்பனைப் பத்திர ஆவண எண்
Deed date|பத்திர நாள்
Northern side (east to west)|வடபுறம் (கிழக்கு மேற்காக)
Southern side (east to west)|தென்புறம் (கிழக்கு மேற்காக)
Eastern side (north to south)|கீழ்புறம் (வடக்கு தெற்காக)
Western side (north to south)|மேல்புறம் (வடக்கு தெற்காக)
Undivided share of land (sq.ft)|பிரிபடாத நிலப் பங்கு (ச.அடி)
Total sale price (Rs.)|மொத்த விற்பனைத் தொகை (ரூ.)
Advance paid (Rs.)|செலுத்திய முன்பணம் (ரூ.)
Advance paid by|முன்பணம் செலுத்திய முறை
Cheque or transaction number|காசோலை அல்லது பரிவர்த்தனை எண்
Complete the sale within|விற்பனையை முடிக்க வேண்டிய காலம்
Firm name|நிறுவனப் பெயர்
Proprietor|உரிமையாளர்
Office address|அலுவலக முகவரி
Flat number|குடியிருப்பு எண்
Floor|தளம்
Block or apartment name|பிளாக் அல்லது குடியிருப்பின் பெயர்
Built-up area (sq.ft)|கட்டடப் பரப்பு (ச.அடி)
Super built-up area (sq.ft)|மொத்தக் கட்டடப் பரப்பு (ச.அடி)
Car parking|வாகன நிறுத்தம்
Witness 1: name and address|சாட்சி 1: பெயர் மற்றும் முகவரி
Witness 2: name and address|சாட்சி 2: பெயர் மற்றும் முகவரி
Encumbrance certificate|வில்லங்கச் சான்றிதழ்
Dashboard|முகப்புப் பலகை
Properties|சொத்துகள்
Verification Requests|சரிபார்ப்புக் கோரிக்கைகள்
Tasks & Approvals|பணிகள் & ஒப்புதல்கள்
Customers & Partners|வாடிக்கையாளர்கள் & கூட்டாளர்கள்
Reports & Analytics|அறிக்கைகள் & பகுப்பாய்வு
Reports & Documentation|அறிக்கைகள் & ஆவணமாக்கம்
Administration|நிர்வாகம்
Workspace|செயல்
Relationship & Insights|உறவுகள் & நுண்ணறிவு
Property Workspace|சொத்துச் செயல்பக்கம்
Land intelligence|நில நுண்ணறிவு
Land Intelligence Platform|நில நுண்ணறிவுத் தளம்
DEMO ORGANIZATION|மாதிரி நிறுவனம்
Enterprise workspace|நிறுவனச் செயல்பக்கம்
Menu|பட்டியல்
Help|உதவி
Search properties or IDs|சொத்து அல்லது எண்ணைத் தேடுக
Search properties|சொத்துகளைத் தேடுக
Search by property ID, name, owner, survey number or location…|சொத்து எண், பெயர், உரிமையாளர், சர்வே எண் அல்லது இடம் மூலம் தேடுக…
Help centre is not connected yet.|உதவி மையம் இன்னும் இணைக்கப்படவில்லை.
Not connected yet: demo only.|இன்னும் இணைக்கப்படவில்லை: மாதிரிக் காட்சி மட்டும்.
Page not found.|பக்கம் கிடைக்கவில்லை.
Go to the dashboard|முகப்புப் பலகைக்குச் செல்க
Not found|கிடைக்கவில்லை
Loading…|ஏற்றப்படுகிறது…
Close|மூடுக
Export|ஏற்றுமதி
Nothing to show.|காட்ட எதுவும் இல்லை.
No records yet for this property.|இந்தச் சொத்துக்கு இன்னும் பதிவுகள் இல்லை.
No actions yet.|இன்னும் செயல்கள் இல்லை.
Back to properties|சொத்துகளுக்குத் திரும்புக
Unknown section.|அறியாத பகுதி.
Go to the overview|மேலோட்டத்திற்குச் செல்க
Cannot reach the API. Is it running?|API-ஐ அணுக முடியவில்லை. அது இயங்குகிறதா?
Property not found|சொத்து கிடைக்கவில்லை
Unknown section|அறியாத பகுதி
Choose a registered property|பதிவு செய்த சொத்தைத் தேர்வு செய்க
Choose a service|சேவையைத் தேர்வு செய்க
Choose a listed service|பட்டியலிலுள்ள சேவையைத் தேர்வு செய்க
Invalid request|தவறான கோரிக்கை
Server error|சேவையகப் பிழை

A consolidated view of property records, verification activity and work in progress.|சொத்துப் பதிவுகள், சரிபார்ப்புச் செயல்பாடுகள் மற்றும் நடைபெறும் பணிகளின் ஒருங்கிணைந்த பார்வை.
Register property|சொத்தைப் பதிவு செய்க
Recent registered properties|சமீபத்தில் பதிவான சொத்துகள்
View all|அனைத்தும் காண்க
Open property|சொத்தைத் திறக்க
My work queue|எனது பணி வரிசை
Today|இன்று
Verification pipeline|சரிபார்ப்பு நிலைகள்
Current workload|தற்போதைய பணிச்சுமை
Recent activity|சமீபத்திய செயல்பாடு
Latest updates|புதிய தகவல்கள்
Registered Properties|பதிவான சொத்துகள்
Open Verification Requests|நிலுவையிலுள்ள சரிபார்ப்புக் கோரிக்கைகள்
Reports Completed|முடிந்த அறிக்கைகள்
Tasks Awaiting Action|நடவடிக்கைக்குக் காத்திருக்கும் பணிகள்
Across all service lines|அனைத்துச் சேவைப் பிரிவுகளிலும்
Legal review pending|சட்ட ஆய்வு நிலுவை
Documents awaiting review|ஆய்வுக்குக் காத்திருக்கும் ஆவணங்கள்
Valuation assignment|மதிப்பீட்டாளர் ஒதுக்கீடு
Approvals requiring action|நடவடிக்கை தேவைப்படும் ஒப்புதல்கள்
Property registration|சொத்துப் பதிவு
Document collection|ஆவணச் சேகரிப்பு
Legal verification|சட்டச் சரிபார்ப்பு
Valuation|மதிப்பீடு
Final report|இறுதி அறிக்கை
Property registered|சொத்து பதிவு செய்யப்பட்டது
EC document uploaded|வில்லங்கச் சான்றிதழ் பதிவேற்றப்பட்டது
Valuation assigned|மதிப்பீட்டாளர் ஒதுக்கப்பட்டார்
Legal review completed|சட்ட ஆய்வு முடிந்தது
Advocate approved|வழக்கறிஞர் ஒப்புதல்

Register properties once, then manage every verification activity from the property workspace.|சொத்தை ஒருமுறை பதிவு செய்து, அனைத்துச் சரிபார்ப்புப் பணிகளையும் சொத்தின் செயல்பக்கத்திலிருந்து நிர்வகிக்கவும்.
All property states|அனைத்து நிலைகளும்
Property state|சொத்தின் நிலை
Select a registered property to open its dedicated workspace.|பதிவான சொத்தைத் தேர்வு செய்து அதன் செயல்பக்கத்தைத் திறக்கவும்.
Registered properties|பதிவான சொத்துகள்
Location|இடம்
Current state|தற்போதைய நிலை
Total Properties|மொத்தச் சொத்துகள்
Across all portfolios|அனைத்துத் தொகுப்புகளிலும்
In Verification|சரிபார்ப்பில்
Active property workspaces|செயலிலுள்ள சொத்துச் செயல்பக்கங்கள்
Completed property reviews|முடிந்த சொத்து ஆய்வுகள்
Needs Attention|கவனம் தேவை
Open issues or missing data|தீராத சிக்கல்கள் அல்லது விடுபட்ட தகவல்

All property verification orders across the organization.|நிறுவனத்தின் அனைத்துச் சொத்துச் சரிபார்ப்பு ஆணைகள்.
New request|புதிய கோரிக்கை
Requests|கோரிக்கைகள்
Organization-wide view|நிறுவன அளவிலான பார்வை
Organization-wide|நிறுவன அளவில்
Reference|குறிப்பு எண்
Property|சொத்து
Service|சேவை
Assigned to|ஒதுக்கப்பட்டவர்
Requested|கோரப்பட்டது
Due|கெடு
Status|நிலை
Total requests|மொத்தக் கோரிக்கைகள்
Sample records|மாதிரிப் பதிவுகள்
Being worked|பணி நடக்கிறது
Not yet started|இன்னும் தொடங்கவில்லை
Closed|முடிக்கப்பட்டவை
Assigned work, pending reviews and approval queues.|ஒதுக்கப்பட்ட பணிகள், நிலுவை ஆய்வுகள் மற்றும் ஒப்புதல் வரிசைகள்.
New task|புதிய பணி
Work queue|பணி வரிசை
Task|பணி
Priority|முன்னுரிமை
Tasks|பணிகள்
High priority|உயர் முன்னுரிமை
Act first|முதலில் செய்க
Past due date|கெடு தாண்டியவை
Obtain missing parent deed link|விடுபட்ட தாய்ப் பத்திரத்தைப் பெறுக
Complete EC transaction review|வில்லங்கப் பரிவர்த்தனை ஆய்வை முடிக்க
Schedule site valuation inspection|நேரடி மதிப்பீட்டு ஆய்வைத் திட்டமிடுக
Request building approval copy|கட்டட அனுமதி நகலைக் கோருக
Customer organizations, advocates, valuers and lenders.|வாடிக்கையாளர் நிறுவனங்கள், வழக்கறிஞர்கள், மதிப்பீட்டாளர்கள் மற்றும் கடன் வழங்குநர்கள்.
Add organization|நிறுவனத்தைச் சேர்க்க
Organizations|நிறுவனங்கள்
ID|எண்
Organization|நிறுவனம்
Segment|பிரிவு
Contact|தொடர்பு
Users|பயனர்கள்
Working with us|எங்களுடன் பணிபுரிபவை
Setup in progress|அமைப்புப் பணி நடக்கிறது
Across organizations|அனைத்து நிறுவனங்களிலும்
Bank|வங்கி
Advocate|வழக்கறிஞர்
Broker|தரகர்
Liaison agent|தொடர்பு முகவர்
Brokers & partners|தரகர்கள் மற்றும் கூட்டாளர்கள்
Landowners|நில உரிமையாளர்கள்
Valuer|மதிப்பீட்டாளர்
Customer|வாடிக்கையாளர்
Chennai branch desk|சென்னைக் கிளை
Operations desk|செயல்பாட்டுப் பிரிவு

Portfolio-level reporting across registered properties.|பதிவான சொத்துகள் அனைத்துக்குமான தொகுப்பு அறிக்கைகள்.
Generate report|அறிக்கை உருவாக்குக
Recent reports|சமீபத்திய அறிக்கைகள்
Report|அறிக்கை
Issued|வழங்கப்பட்டது
Service performance|சேவைச் செயல்திறன்
Reports generated|உருவான அறிக்கைகள்
Average turnaround|சராசரி முடிப்புக் காலம்
SLA achievement|SLA நிறைவேற்றம்
Open observations|தீராத குறிப்புகள்
Across all properties|அனைத்துச் சொத்துகளிலும்
Document processing|ஆவணச் செயலாக்கம்
Final report delivery|இறுதி அறிக்கை வழங்கல்
Property verification report|சொத்துச் சரிபார்ப்பு அறிக்கை
Preliminary title summary|முதற்கட்ட உரிமைச் சுருக்கம்

Cross-property report library, finalized documents and deed-writing service requests.|அனைத்துச் சொத்துகளின் அறிக்கை நூலகம், இறுதி ஆவணங்கள் மற்றும் பத்திரம் எழுதும் சேவைக் கோரிக்கைகள்.
New document request|புதிய ஆவணக் கோரிக்கை
Report library|அறிக்கை நூலகம்
Report ID|அறிக்கை எண்
Report type|அறிக்கை வகை
Version|பதிப்பு
Issue status|வழங்கல் நிலை
Open|திறக்க
Document services|ஆவணச் சேவைகள்
Request management|கோரிக்கை நிர்வாகம்
Request|கோருக
Stage|கட்டம்
Start a service from a registered property|பதிவான சொத்திலிருந்து சேவையைத் தொடங்குக
Select property first|முதலில் சொத்தைத் தேர்வு செய்க
The request inherits verified property particulars, then asks for missing party or transaction details.|சரிபார்த்த சொத்து விவரங்கள் கோரிக்கையில் தானாகச் சேரும்; விடுபட்ட நபர் அல்லது பரிவர்த்தனை விவரங்கள் பின்னர் கேட்கப்படும்.
Choose property and service|சொத்தையும் சேவையையும் தேர்வு செய்க
Issued reports|வழங்கிய அறிக்கைகள்
Across registered properties|பதிவான சொத்துகளில்
Drafts awaiting approval|ஒப்புதலுக்குக் காத்திருக்கும் வரைவுகள்
Reviewer action required|ஆய்வாளர் நடவடிக்கை தேவை
Deed-writing requests|பத்திரம் எழுதும் கோரிக்கைகள்
Active service requests|செயலிலுள்ள சேவைக் கோரிக்கைகள்
Patta service requests|பட்டா சேவைக் கோரிக்கைகள்
Application assistance|விண்ணப்ப உதவி
Comprehensive Property Report|முழுமையான சொத்து அறிக்கை
Legal Due Diligence|சட்ட முன் ஆய்வு
Legal Due Diligence Report|சட்ட முன் ஆய்வு அறிக்கை
Valuation Report|மதிப்பீட்டு அறிக்கை

Users, roles, service templates and integrations.|பயனர்கள், பொறுப்புகள், சேவை வார்ப்புருக்கள் மற்றும் இணைப்புகள்.
Invite user|பயனரை அழைக்க
Users and roles|பயனர்களும் பொறுப்புகளும்
Name|பெயர்
Role|பொறுப்பு
Access|அணுகல்
Integrations|இணைப்புகள்
Service templates|சேவை வார்ப்புருக்கள்
Configurable|அமைக்கத்தக்கது
Administrator|நிர்வாகி
All modules|அனைத்துப் பகுதிகள்
Operations|செயல்பாடுகள்
Documents and tasks|ஆவணங்களும் பணிகளும்
Invited|அழைக்கப்பட்டார்
Document storage|ஆவணச் சேமிப்பகம்
Not connected|இணைக்கப்படவில்லை
OCR and extraction|OCR மற்றும் தகவல் பிரித்தெடுப்பு
Map provider|வரைபட வழங்குநர்
Identity provider|அடையாளச் சேவை வழங்குநர்
Payment gateway|கட்டண நுழைவாயில்
Encumbrance review|வில்லங்க ஆய்வு

Property name|சொத்தின் பெயர்
Property type|சொத்து வகை
Address|முகவரி
Registered owner|பதிவு உரிமையாளர்
Survey number|சர்வே எண்
Extent|பரப்பளவு
Village|கிராமம்
Taluk|வட்டம்
District|மாவட்டம்
Sub-Registrar Office|சார் பதிவாளர் அலுவலகம்
PIN code|அஞ்சல் குறியீடு
Save property|சொத்தைச் சேமிக்க
New verification request|புதிய சரிபார்ப்புக் கோரிக்கை
Create request|கோரிக்கையை உருவாக்குக
New document service request|புதிய ஆவணச் சேவைக் கோரிக்கை
The request uses the property's recorded particulars. Missing party or transaction details are collected afterwards.|சொத்தில் பதிவான விவரங்கள் பயன்படுத்தப்படும். விடுபட்ட நபர் அல்லது பரிவர்த்தனை விவரங்கள் பின்னர் பெறப்படும்.
Legal due diligence|சட்ட முன் ஆய்வு
Property valuation|சொத்து மதிப்பீடு

A complete, property-specific record for legal, document, valuation and transaction work.|சட்டம், ஆவணம், மதிப்பீடு மற்றும் பரிவர்த்தனைப் பணிகளுக்கான சொத்தின் முழுப் பதிவு.
Add document|ஆவணத்தைச் சேர்க்க
Registered property|பதிவான சொத்து
Edit property|சொத்தைத் திருத்துக
New verification|புதிய சரிபார்ப்பு
Selected property|தேர்ந்த சொத்து
Property sections|சொத்துப் பகுதிகள்
Property reference|சொத்துக் குறிப்பு எண்
Overview|மேலோட்டம்
Ownership & Title|உடைமை & உரிமை
Documents|ஆவணங்கள்
Encumbrance|வில்லங்கம்
Legal Review|சட்ட ஆய்வு
GIS & Survey|GIS & நில அளவை
Risk|இடர்
Risk Analysis|இடர் பகுப்பாய்வு
Litigation|வழக்குகள்
Approvals & Compliance|அனுமதிகள் & விதிப்பின்பற்றல்
Transactions|பரிவர்த்தனைகள்
Activity Log|செயல்பாட்டுப் பதிவு
Reports & Services|அறிக்கைகள் & சேவைகள்

Residential|குடியிருப்பு
Independent house|தனி வீடு
Commercial|வணிகம்
Office|அலுவலகம்
Vacant land|காலி நிலம்
Residential plot|குடியிருப்பு மனை
Apartment|அடுக்குமாடிக் குடியிருப்பு
Verification in progress|சரிபார்ப்பு நடக்கிறது
Documents pending|ஆவணங்கள் நிலுவை
Verified|சரிபார்க்கப்பட்டது
Valuation scheduled|மதிப்பீடு திட்டமிடப்பட்டது
Moderate|மிதமானது
Low|குறைவு
High|அதிகம்
Medium|நடுத்தரம்
Legal review|சட்ட ஆய்வு
Completed|முடிந்தது
In progress|நடைபெறுகிறது
Pending|நிலுவை
Overdue|தாமதம்
Active|செயலில்
Onboarding|சேர்க்கை நடக்கிறது
Draft|வரைவு
Needs review|ஆய்வு தேவை

Property particulars|சொத்து விவரங்கள்
Registry profile|பதிவேட்டு விவரம்
Property status & readiness|சொத்தின் நிலை & தயார்நிலை
Current workflow stage|தற்போதைய பணிக் கட்டம்
Risk classification|இடர் வகைப்பாடு
Valuation pending|மதிப்பீடு நிலுவை
Last updated|கடைசியாகப் புதுப்பித்தது
Document completeness|ஆவண முழுமை
Completion is based on the property checklist. It does not indicate legal clearance.|இந்த அளவு சொத்துச் சரிபார்ப்புப் பட்டியலை அடிப்படையாகக் கொண்டது. சட்ட ரீதியாகத் தடையில்லை என்று பொருளல்ல.
Outstanding actions|நிலுவைச் செயல்கள்
Property work queue|சொத்துப் பணி வரிசை
Property milestones|சொத்தின் முக்கியக் கட்டங்கள்
Lifecycle tracking|காலவரிசைக் கண்காணிப்பு
Property ID|சொத்து எண்
Land extent|நிலப் பரப்பளவு
Registration jurisdiction|பதிவு எல்லை
Not finalized|இறுதியாகவில்லை
Confirm survey extent against FMB|FMB-உடன் சர்வே பரப்பளவை உறுதி செய்க
Registry profile created|பதிவேட்டு விவரம் உருவானது
Documents received|பெறப்பட்ட ஆவணங்கள்
Legal review assigned|சட்ட ஆய்வு ஒதுக்கப்பட்டது
Awaiting inspection allocation|ஆய்வாளர் ஒதுக்கீட்டுக்குக் காத்திருக்கிறது
Just registered|இப்போது பதிவானது

Current ownership|தற்போதைய உடைமை
Edit ownership|உடைமையைத் திருத்துக
Owner / Party|உரிமையாளர் / தரப்பினர்
Ownership type|உடைமை வகை
Share|பங்கு
Evidence|சான்று
Verification|சரிபார்ப்பு
Title chain summary|உரிமைத் தொடர் சுருக்கம்
Historical ownership|முந்தைய உடைமை
Title document register|உரிமை ஆவணப் பதிவேடு
Add title document|உரிமை ஆவணத்தைச் சேர்க்க
Document|ஆவணம்
Instrument type|பத்திர வகை
Execution / registration|எழுதிய / பதிவு நாள்
Parties|தரப்பினர்
Review result|ஆய்வு முடிவு
Title review findings|உரிமை ஆய்வுக் கண்டறிவுகள்
As per deed|பத்திரத்தின்படி
Sale Deed|கிரையப் பத்திரம்
Review|ஆய்வு
Other co-owners|பிற இணை உரிமையாளர்கள்
Undivided land interests|பிரிக்கப்படாத நிலப் பங்கு
As per registered deeds|பதிவான பத்திரங்களின்படி
Parent deeds|தாய்ப் பத்திரங்கள்
To verify|சரிபார்க்க வேண்டும்
Current conveyance|தற்போதைய உரிமை மாற்றம்
Sale deed in current owner's name|தற்போதைய உரிமையாளர் பெயரிலுள்ள கிரையப் பத்திரம்
Source document required|மூல ஆவணம் தேவை
Prior conveyance|முந்தைய உரிமை மாற்றம்
Parent deed / previous transfer|தாய்ப் பத்திரம் / முந்தைய மாற்றம்
Before 2012|2012-க்கு முன்
Verify|சரிபார்க்க
Earlier title|அதற்கும் முந்தைய உரிமை
Historical root of title|உரிமையின் ஆரம்ப மூலம்
Lookback period to be established|ஆய்வுக் காலம் நிர்ணயிக்கப்பட வேண்டும்
Sale Deed – 2012|கிரையப் பத்திரம் – 2012
Conveyance|உரிமை மாற்றப் பத்திரம்
Details to extract|விவரங்கள் எடுக்க வேண்டும்
Seller → Current owner|விற்றவர் → தற்போதைய உரிமையாளர்
Indexed|அட்டவணைப்படுத்தப்பட்டது
Parent Deed|தாய்ப் பத்திரம்
Date / document no. pending|நாள் / ஆவண எண் நிலுவை
Previous owners|முந்தைய உரிமையாளர்கள்
Missing link|தொடர் விடுபட்டுள்ளது
Settlement / Partition|செட்டில்மெண்ட் / பாகப் பிரிவினை
If applicable|பொருந்தினால்
if applicable|பொருந்தினால்
Not yet provided|இன்னும் வழங்கப்படவில்லை
Family / co-owners|குடும்பத்தினர் / இணை உரிமையாளர்கள்
Not assessed|மதிப்பிடப்படவில்லை
Legal heir / release|வாரிசு / விடுதலைப் பத்திரம்
Heirs / releasors|வாரிசுகள் / விடுதலை அளித்தவர்கள்
Confirm continuous chain of title for the required lookback period.|தேவையான காலத்திற்கு உரிமைத் தொடர் இடைவெளியின்றி உள்ளதை உறுதி செய்க.
Verify legal capacity and identity of each transferor.|ஒவ்வொரு உரிமை மாற்றியவரின் சட்டத் தகுதியையும் அடையாளத்தையும் சரிபார்க்க.
Reconcile undivided share with parent land and other units.|பிரிக்கப்படாத பங்கை மூல நிலம் மற்றும் பிற அலகுகளுடன் ஒப்பிடுக.
Check whether any release, partition, settlement or inheritance instrument affects title.|விடுதலை, பாகப் பிரிவினை, செட்டில்மெண்ட் அல்லது வாரிசு ஆவணம் ஏதேனும் உரிமையைப் பாதிக்கிறதா எனப் பார்க்க.

Across this property|இந்தச் சொத்தில்
Reviewer approved|ஆய்வாளர் ஒப்புதல் பெற்றவை
AI extraction pending|AI தகவல் பிரிப்பு நிலுவை
OCR / metadata review|OCR / தகவல் ஆய்வு
Missing / requested|விடுபட்டவை / கோரியவை
Checklist gaps|பட்டியலில் விடுபாடுகள்
Property document register|சொத்து ஆவணப் பதிவேடு
Upload documents|ஆவணங்களைப் பதிவேற்றுக
Document name|ஆவணப் பெயர்
Category|வகைப்பாடு
Date|நாள்
Pages|பக்கங்கள்
Extraction|தகவல் பிரிப்பு
Document quality & control|ஆவணத் தரம் & கட்டுப்பாடு
Title deed|உரிமைப் பத்திரம்
Extracted|பிரித்தெடுக்கப்பட்டது
Encumbrance Certificate|வில்லங்கச் சான்றிதழ்
Processing|செயலாக்கத்தில்
In review|ஆய்வில்
Patta Extract|பட்டா நகல்
Revenue|வருவாய்த் துறை
FMB Sketch|FMB வரைபடம்
Survey|நில அளவை
Not started|தொடங்கவில்லை
Building Approval|கட்டட அனுமதி
Planning|திட்டமிடல்
Property Tax Receipt|சொத்து வரி ரசீது
Tax|வரி
OCR text searchable|OCR உரையைத் தேட முடிகிறது
Complete|முழுமை
Page sequence complete|பக்க வரிசை முழுமை
Image clarity checked|படத் தெளிவு பார்க்கப்பட்டது
Metadata reviewed|ஆவணத் தகவல் ஆய்வு செய்யப்பட்டது
Version history retained|பதிப்பு வரலாறு பாதுகாக்கப்பட்டது
Source authenticity reviewed|மூல உண்மைத்தன்மை ஆய்வு

EC coverage|வில்லங்கச் சான்று உள்ளடக்கும் காலம்
Requested lookback period|கோரிய ஆய்வுக் காலம்
Entries detected|கண்டறிந்த பதிவுகள்
Illustrative extraction|மாதிரித் தகவல்
Mortgage entries|அடமானப் பதிவுகள்
Requires instrument review|பத்திர ஆய்வு தேவை
Unresolved matches|பொருந்தாத பதிவுகள்
Reconciliation required|ஒப்பிட்டுச் சரிசெய்ய வேண்டும்
Encumbrance certificate details|வில்லங்கச் சான்றிதழ் விவரங்கள்
Upload / replace EC|வில்லங்கச் சான்றைப் பதிவேற்றுக / மாற்றுக
EC transaction entries|வில்லங்கப் பரிவர்த்தனைப் பதிவுகள்
Extracted entries require source verification|பிரித்தெடுத்த பதிவுகளை மூல ஆவணத்துடன் சரிபார்க்க வேண்டும்
Document / Entry|ஆவணம் / பதிவு
Type|வகை
Executant → Claimant|எழுதிக் கொடுத்தவர் → பெற்றவர்
Consideration|கிரயத் தொகை
Reconciliation checks|ஒப்பீட்டுச் சோதனைகள்
Encumbrance observations|வில்லங்கக் குறிப்புகள்
An EC is not a complete substitute for all forms of legal, equitable or unregistered claims. Findings require professional review.|வில்லங்கச் சான்றிதழ் அனைத்துச் சட்ட ரீதியான அல்லது பதிவு செய்யப்படாத உரிமைக் கோரல்களையும் காட்டாது. கண்டறிவுகளை நிபுணர் ஆய்வு செய்ய வேண்டும்.
Assign EC review|வில்லங்க ஆய்வை ஒதுக்குக
EC period|வில்லங்கக் காலம்
EC reference|வில்லங்கச் சான்று எண்
Pending extraction|இன்னும் எடுக்கப்படவில்லை
Property identifiers|சொத்து அடையாளங்கள்
verify|சரிபார்க்க
Search scope|தேடல் எல்லை
Registered transactions in selected period|தேர்ந்த காலத்தில் பதிவான பரிவர்த்தனைகள்
Review status|ஆய்வு நிலை
Preliminary extraction|முதற்கட்டத் தகவல்
not certified|சான்றளிக்கப்படவில்லை
Sale deed|கிரையப் பத்திரம்
No. pending|எண் நிலுவை
Sale|விற்பனை
Match deed|பத்திரத்துடன் ஒப்பிடுக
Mortgage entry|அடமானப் பதிவு
pending|நிலுவை
Mortgage|அடமானம்
Borrower → Lender|கடன் பெற்றவர் → கடன் கொடுத்தவர்
Not extracted|எடுக்கப்படவில்லை
Investigate|விசாரிக்க வேண்டும்
Release|விடுதலை
Lender → Owner|கடன் கொடுத்தவர் → உரிமையாளர்
Check linkage|தொடர்பைச் சரிபார்க்க
Other entry|பிற பதிவு
unclassified|வகைப்படுத்தப்படவில்லை
Unknown|தெரியவில்லை
Parties to verify|தரப்பினரைச் சரிபார்க்க வேண்டும்
Unclassified|வகைப்படுத்தப்படாதது
EC owner names against title deeds|வில்லங்கச் சான்றிலுள்ள பெயர்களைப் பத்திரங்களுடன் ஒப்பிடுதல்
Survey and subdivision references|சர்வே மற்றும் உட்பிரிவு எண்கள்
Mortgage and release linkage|அடமானம் – விடுதலை தொடர்பு
Document number and SRO validation|ஆவண எண் மற்றும் சார் பதிவாளர் அலுவலகச் சரிபார்ப்பு
Search period continuity|தேடல் காலத்தின் தொடர்ச்சி

Legal review stage|சட்ட ஆய்வுக் கட்டம்
Title review|உரிமை ஆய்வு
Advocate assigned|வழக்கறிஞர் ஒதுக்கப்பட்டார்
Checklist items|பட்டியல் உருப்படிகள்
Opinion status|சட்டக் கருத்தின் நிலை
Draft pending|வரைவு நிலுவை
Not approved|ஒப்புதல் இல்லை
Legal due diligence checklist|சட்ட முன் ஆய்வுப் பட்டியல்
Assigned legal professional|ஒதுக்கப்பட்ட சட்ட நிபுணர்
Manage assignment|ஒதுக்கீட்டை நிர்வகிக்க
Legal observations & requisitions|சட்டக் குறிப்புகளும் கோரிக்கைகளும்
Add observation|குறிப்பைச் சேர்க்க
Ref|எண்
Observation|குறிப்பு
Severity|தீவிரம்
Owner|பொறுப்பாளர்
Legal opinion preparation|சட்டக் கருத்துத் தயாரிப்பு
Final legal opinion must be prepared and approved by the appointed qualified advocate.|இறுதிச் சட்டக் கருத்தை நியமிக்கப்பட்ட தகுதியுள்ள வழக்கறிஞரே தயாரித்து ஒப்புதல் அளிக்க வேண்டும்.
Identity and KYC of owner|உரிமையாளரின் அடையாளம் மற்றும் KYC
Reviewed|ஆய்வு செய்யப்பட்டது
Current title deed verification|தற்போதைய உரிமைப் பத்திரச் சரிபார்ப்பு
Parent deed chain / lookback|தாய்ப் பத்திரத் தொடர் ஆய்வு
EC and encumbrance analysis|வில்லங்கப் பகுப்பாய்வு
Patta / revenue record consistency|பட்டா / வருவாய்ப் பதிவுப் பொருத்தம்
FMB / survey extent verification|FMB / சர்வே பரப்பளவுச் சரிபார்ப்பு
Planning and building approvals|மனை மற்றும் கட்டட அனுமதிகள்
Litigation, acquisition and restriction searches|வழக்கு, கையகப்படுத்தல் மற்றும் தடைத் தேடல்கள்
Firm|சட்ட நிறுவனம்
Assigned on|ஒதுக்கிய நாள்
Target date|இலக்கு நாள்
Review scope|ஆய்வு எல்லை
Title, EC, revenue records|உரிமை, வில்லங்கம், வருவாய்ப் பதிவுகள்
Approval authority|ஒப்புதல் அதிகாரி
Senior legal reviewer|மூத்த சட்ட ஆய்வாளர்
Parent deed chain link to be produced|தாய்ப் பத்திரத் தொடரைச் சமர்ப்பிக்க வேண்டும்
Parent deed missing|தாய்ப் பத்திரம் இல்லை
EC mortgage entry requires release linkage|அடமானப் பதிவுக்கு விடுதலைப் பதிவு தேவை
EC entry 2016|2016 வில்லங்கப் பதிவு
Under review|ஆய்வில் உள்ளது
Survey extent to be reconciled with FMB|சர்வே பரப்பளவை FMB-உடன் ஒப்பிட வேண்டும்
Sale deed / FMB|கிரையப் பத்திரம் / FMB
Surveyor|நில அளவையர்
Property description and instructions|சொத்து விவரமும் அறிவுறுத்தல்களும்
Drafted|வரையப்பட்டது
Documents examined and search period|ஆய்வு செய்த ஆவணங்களும் தேடல் காலமும்
Title flow and ownership findings|உரிமைத் தொடர் மற்றும் உடைமைக் கண்டறிவுகள்
Encumbrance and litigation findings|வில்லங்கம் மற்றும் வழக்குக் கண்டறிவுகள்
Qualifications, requisitions and limitations|நிபந்தனைகள், கோரிக்கைகள் மற்றும் வரம்புகள்
Advocate conclusion and signature|வழக்கறிஞரின் முடிவும் கையொப்பமும்

Valuation purpose|மதிப்பீட்டின் நோக்கம்
Bank / lender use|வங்கி / கடன் பயன்பாடு
Inspection status|ஆய்வு நிலை
Site visit not completed|நேரடி ஆய்வு முடியவில்லை
Assignment proposed|ஒதுக்கீடு முன்மொழிவு
Report status|அறிக்கை நிலை
Not issued|வழங்கப்படவில்லை
Awaiting assessment|மதிப்பீட்டுக்குக் காத்திருக்கிறது
Property measurement & characteristics|சொத்தின் அளவுகளும் தன்மைகளும்
Building age|கட்டடத்தின் வயது
To be confirmed|உறுதி செய்யப்பட வேண்டும்
Road width|சாலை அகலம்
Site verification|நேரடிச் சரிபார்ப்பு
Parking|வாகன நிறுத்தம்
Approval status|அனுமதி நிலை
CMDA / DTCP documents to review|CMDA / DTCP ஆவணங்களை ஆய்வு செய்ய வேண்டும்
Valuation type|மதிப்பீட்டு வகை
Market / mortgage|சந்தை / அடமானம்
Inspection date|ஆய்வு நாள்
To be scheduled|திட்டமிடப்பட வேண்டும்
Report due date|அறிக்கைக் கெடு
Lender reference|கடன் வழங்குநர் குறிப்பு
Not linked|இணைக்கப்படவில்லை
Methodology|மதிப்பீட்டு முறை
Comparable market + cost approach|சந்தை ஒப்பீடு + செலவு அடிப்படை
Valuation assignment|மதிப்பீட்டாளர் ஒதுக்கீடு
Schedule inspection|ஆய்வைத் திட்டமிடுக
Valuation working sheet|மதிப்பீட்டுக் கணக்குத் தாள்
Values pending professional assessment|நிபுணர் மதிப்பீட்டுக்குப் பின் தொகைகள் நிரப்பப்படும்
Component|கூறு
Basis|அடிப்படை
Quantity / rate|அளவு / விகிதம்
Value|மதிப்பு
Comparable property analysis|ஒப்பீட்டுச் சொத்துப் பகுப்பாய்வு
Comparable|ஒப்பீடு
Area|பரப்பு
Rate|விலை விகிதம்
Adjustment|சரிக்கட்டல்
Land value|நில மதிப்பு
Comparable sales|ஒத்த விற்பனைகள்
Market comparables|சந்தை ஒப்பீடுகள்
Building replacement cost|கட்டட மறுகட்டுமானச் செலவு
Built-up area × rate|கட்டடப் பரப்பு × விகிதம்
Measurement and specification|அளவீடும் விவரக்குறிப்பும்
Depreciation|தேய்மானம்
Age and condition|வயதும் நிலையும்
Inspection findings|ஆய்வுக் கண்டறிவுகள்
Other improvements|பிற மேம்பாடுகள்
As applicable|பொருந்தும் வகையில்
Site photographs|இடத்தின் புகைப்படங்கள்
Market value|சந்தை மதிப்பு
Valuer's conclusion|மதிப்பீட்டாளரின் முடிவு
Signed valuation report|கையொப்பமிட்ட மதிப்பீட்டு அறிக்கை
Realizable / distress value|உடனடி விற்பனை மதிப்பு
Lender methodology|கடன் வழங்குநரின் முறை
Valuer approval|மதிப்பீட்டாளர் ஒப்புதல்
Nearby locality|அருகிலுள்ள பகுதி

Parcel map & location|மனை வரைபடமும் அமைவிடமும்
Map integration pending|வரைபட இணைப்பு நிலுவை
Interactive cadastral map|ஊடாடும் நில வரைபடம்
Connect licensed map tiles and verified parcel geometry.|உரிமம் பெற்ற வரைபடத்தையும் சரிபார்த்த மனை எல்லைகளையும் இணைக்கவும்.
Survey particulars|நில அளவை விவரங்கள்
Boundary and measurement schedule|எல்லை மற்றும் அளவு அட்டவணை
Boundary|எல்லை
As per document|ஆவணத்தின்படி
Site / survey observation|நேரடி / அளவைக் குறிப்பு
Match status|பொருத்த நிலை
Spatial due diligence layers|இடம்சார் ஆய்வு அடுக்குகள்
Subdivision|உட்பிரிவு
To be extracted from records|பதிவுகளிலிருந்து எடுக்க வேண்டும்
FMB reference|FMB குறிப்பு
Not uploaded|பதிவேற்றப்படவில்லை
Latitude / Longitude|அட்சரேகை / தீர்க்கரேகை
Awaiting geocoding|இடக் குறியீட்டுக்குக் காத்திருக்கிறது
Parcel geometry|மனை எல்லை வடிவம்
Not mapped|வரைபடத்தில் இல்லை
North|வடக்கு
South|தெற்கு
East|கிழக்கு
West|மேற்கு
Pending deed extraction|பத்திரத்திலிருந்து எடுக்கப்பட வேண்டும்
Pending survey|அளவீடு நிலுவை
FMB sketch overlay|FMB வரைபட மேற்பொருத்தம்
Revenue parcel boundary|வருவாய்ப் பதிவு எல்லை
Road access and width|சாலை வசதியும் அகலமும்
Water body proximity|நீர்நிலை அருகாமை
Master plan / zoning|முழுமைத் திட்டம் / நில வகைப்பாடு
Flood / CRZ / restriction overlays|வெள்ளம் / CRZ / தடை அடுக்குகள்
Data source required|தரவு மூலம் தேவை

Property risk profile|சொத்தின் இடர் விவரம்
Illustrative score. Configure weighted rules and evidence requirements before production use.|இது மாதிரி மதிப்பெண். உண்மைப் பயன்பாட்டுக்கு முன் விதிகளையும் சான்றுத் தேவைகளையும் அமைக்க வேண்டும்.
Title continuity|உரிமைத் தொடர்ச்சி
Survey consistency|சர்வே பொருத்தம்
Planning compliance|திட்ட விதிப்பின்பற்றல்
Litigation exposure|வழக்கு இடர்
Risk register|இடர் பதிவேடு
Risk ID|இடர் எண்
Finding|கண்டறிவு
Parent deed link not established|தாய்ப் பத்திரத் தொடர்பு நிறுவப்படவில்லை
Legal team|சட்டக் குழு
EC entry needs mortgage release confirmation|அடமான விடுதலை உறுதிப்படுத்தப்பட வேண்டும்
Survey extent comparison pending|சர்வே பரப்பளவு ஒப்பீடு நிலுவை
Approval documents incomplete|அனுமதி ஆவணங்கள் முழுமையில்லை
Risk treatment and resolution tracking|இடர் தீர்வுக் கண்காணிப்பு
Assign responsible reviewer|பொறுப்பு ஆய்வாளரை நியமிக்க
Attach supporting evidence|ஆதாரச் சான்றை இணைக்க
Record mitigation / clarification|தீர்வு / விளக்கத்தைப் பதிவு செய்க
Independent reviewer validation|தனி ஆய்வாளர் சரிபார்ப்பு
Close finding with audit trail|தணிக்கைப் பதிவுடன் கண்டறிவை முடிக்க
Workflow step|பணிப் படி

Cases identified|கண்டறிந்த வழக்குகள்
Search not connected|தேடல் இணைக்கப்படவில்லை
Court orders|நீதிமன்ற உத்தரவுகள்
No source uploaded|மூல ஆவணம் பதிவேற்றப்படவில்லை
Next hearing|அடுத்த விசாரணை
Not available|கிடைக்கவில்லை
Required|தேவை
Search scope to approve|தேடல் எல்லைக்கு ஒப்புதல் தேவை
Property litigation register|சொத்து வழக்குப் பதிவேடு
Add case|வழக்கைச் சேர்க்க
Case reference|வழக்கு எண்
Court / forum|நீதிமன்றம் / மன்றம்
Case type|வழக்கு வகை
Last event|கடைசி நிகழ்வு
No verified case linked|சரிபார்த்த வழக்கு எதுவும் இணைக்கப்படவில்லை
A blank case register does not mean the property is litigation-free.|பதிவேடு காலியாக இருப்பது சொத்தில் வழக்கே இல்லை என்று பொருளல்ல.
Case document repository|வழக்கு ஆவணக் காப்பகம்
Owner / party name search|உரிமையாளர் / தரப்பினர் பெயர்த் தேடல்
Property address and survey references|சொத்து முகவரியும் சர்வே எண்களும்
Relevant court jurisdictions|தொடர்புடைய நீதிமன்ற எல்லைகள்
Case status and order review|வழக்கு நிலை மற்றும் உத்தரவு ஆய்வு
Attachment / stay order review|ஜப்தி / தடை உத்தரவு ஆய்வு
To be assigned|ஒதுக்கப்பட வேண்டும்
Plaint / petition|வழக்குரை / மனு
Written statement|எதிர்வாத உரை
Interim applications|இடைக்கால மனுக்கள்
Final judgment / decree|இறுதித் தீர்ப்பு / தீர்ப்பாணை
Appeal / execution proceedings|மேல்முறையீடு / நிறைவேற்று நடவடிக்கைகள்

Planning, building and statutory approvals|மனை, கட்டட மற்றும் சட்டப்பூர்வ அனுமதிகள்
Add approval|அனுமதியைச் சேர்க்க
Approval / certificate|அனுமதி / சான்றிதழ்
Authority|அதிகார அமைப்பு
Validity|செல்லுபடிக் காலம்
Compliance observations|விதிப்பின்பற்றல் குறிப்புகள்
Layout / planning approval|மனைப் பிரிவு / திட்ட அனுமதி
CMDA / DTCP|CMDA / DTCP
TNRERA|TNRERA
To be extracted|எடுக்கப்பட வேண்டும்
Document required|ஆவணம் தேவை
Building plan approval|கட்டட வரைபட அனுமதி
Local planning authority|உள்ளூர் திட்டக் குழுமம்
RERA registration|RERA பதிவு
Applicability check|பொருந்துமா எனச் சோதிக்க
To assess|மதிப்பிட வேண்டும்
Completion certificate|கட்டுமான நிறைவுச் சான்றிதழ்
Competent authority|உரிய அதிகாரி
Not provided|வழங்கப்படவில்லை
Missing|இல்லை
Occupancy certificate|குடியிருப்புத் தகுதிச் சான்றிதழ்
Property tax assessment|சொத்து வரி விதிப்பு
Local body|உள்ளாட்சி அமைப்பு
Current year|நடப்பு ஆண்டு
Approved plan versus existing construction|அனுமதித்த வரைபடமும் தற்போதைய கட்டுமானமும்
Floor / unit configuration consistency|தளம் / அலகு அமைப்புப் பொருத்தம்
Land use and zoning|நிலப் பயன்பாடும் வகைப்பாடும்
Setback and FSI / FAR compliance|பக்க இடைவெளி மற்றும் FSI / FAR விதிகள்
Tax assessment and dues|வரி விதிப்பும் நிலுவையும்
Review required|ஆய்வு தேவை

Known transfer events|அறிந்த உரிமை மாற்றங்கள்
Illustrative title history|மாதிரி உரிமை வரலாறு
Current transaction|நடப்புப் பரிவர்த்தனை
None|இல்லை
No sale workflow open|விற்பனைப் பணி எதுவும் இல்லை
Registration status|பதிவு நிலை
Historical|முந்தையது
Current deed indexed|தற்போதைய பத்திரம் அட்டவணையில்
Transfer review|உரிமை மாற்ற ஆய்வு
Chain validation required|தொடர் சரிபார்ப்பு தேவை
Historical transaction register|முந்தைய பரிவர்த்தனைப் பதிவேடு
Record transaction|பரிவர்த்தனையைப் பதிவு செய்க
Instrument|பத்திரம்
Registration ref.|பதிவுக் குறிப்பு
Transferor|உரிமை மாற்றியவர்
Transferee|உரிமை பெற்றவர்
Current transaction workspace|நடப்புப் பரிவர்த்தனைப் பணிகள்
Previous owner|முந்தைய உரிமையாளர்
Current owner|தற்போதைய உரிமையாளர்
Parent conveyance|மூல உரிமை மாற்றம்
Details pending|விவரங்கள் நிலுவை
Historical owner|பழைய உரிமையாளர்
Buyer / seller KYC|வாங்குபவர் / விற்பவர் KYC
Agreement and sale deed draft|ஒப்பந்தம் மற்றும் கிரையப் பத்திர வரைவு
Advance and consideration tracking|முன்பணம் மற்றும் கிரயத் தொகைக் கண்காணிப்பு
Loan closure / encumbrance clearance|கடன் முடிப்பு / வில்லங்க நீக்கம்
Registration appointment|பதிவுக்கான நேரம் ஒதுக்கீடு
Post-registration ownership update|பதிவுக்குப் பின் உரிமையாளர் பெயர் மாற்றம்
Not initiated|தொடங்கப்படவில்லை

Complete property audit trail|சொத்தின் முழுத் தணிக்கைப் பதிவு
Chronological events|காலவரிசை நிகழ்வுகள்
Property record created|சொத்துப் பதிவு உருவானது
Registry entry established|பதிவேட்டில் சேர்க்கப்பட்டது
System|அமைப்பு
Sale deed uploaded|கிரையப் பத்திரம் பதிவேற்றப்பட்டது
Document repository|ஆவணக் காப்பகம்
Operations user|செயல்பாட்டுப் பயனர்
Patta extract uploaded|பட்டா நகல் பதிவேற்றப்பட்டது
OCR completed|OCR முடிந்தது
EC uploaded|வில்லங்கச் சான்று பதிவேற்றப்பட்டது
Extraction processing|தகவல் பிரிப்பு நடக்கிறது
Legal verification assigned|சட்டச் சரிபார்ப்பு ஒதுக்கப்பட்டது
Admin|நிர்வாகி
Risk observation created|இடர் குறிப்பு உருவானது
Legal reviewer|சட்ட ஆய்வாளர்

Finalized reports|இறுதி அறிக்கைகள்
Available for issue|வழங்கத் தயார்
Draft reports|வரைவு அறிக்கைகள்
Awaiting reviewer approval|ஆய்வாளர் ஒப்புதலுக்குக் காத்திருப்பு
Service requests|சேவைக் கோரிக்கைகள்
Patta / deed preparation|பட்டா / பத்திரத் தயாரிப்பு
Pending customer inputs|வாடிக்கையாளர் தகவல் நிலுவை
Required to proceed|தொடர இவை தேவை
Property report generation|சொத்து அறிக்கை உருவாக்கம்
Generate from approved property data|ஒப்புதல் பெற்ற சொத்துத் தகவலிலிருந்து உருவாக்குக
Reports should use the latest approved data and preserve the source records, reviewer approvals, report version and issue date.|அறிக்கைகள் கடைசியாக ஒப்புதல் பெற்ற தகவலைப் பயன்படுத்த வேண்டும்; மூலப் பதிவுகள், ஒப்புதல்கள், பதிப்பு மற்றும் வழங்கிய நாள் பாதுகாக்கப்பட வேண்டும்.
Included information|உள்ளடங்கும் தகவல்
Data readiness|தகவல் தயார்நிலை
Action|செயல்
Ready for review|ஆய்வுக்குத் தயார்
Legal sign-off pending|சட்ட ஒப்புதல் நிலுவை
Preview report|அறிக்கை முன்பார்வை
Property Valuation Report|சொத்து மதிப்பீட்டு அறிக்கை
Open valuation|மதிப்பீட்டைத் திறக்க
Encumbrance & Document Report|வில்லங்கம் & ஆவண அறிக்கை
Property Verification Certificate|சொத்துச் சரிபார்ப்புச் சான்றிதழ்
Approval required|ஒப்புதல் தேவை
Prepare certificate|சான்றிதழ் தயாரிக்க
Data required|தகவல் தேவை
Property profile, ownership, title chain, EC, approvals, valuation and risk summary|சொத்து விவரம், உடைமை, உரிமைத் தொடர், வில்லங்கம், அனுமதிகள், மதிப்பீடு மற்றும் இடர் சுருக்கம்
Title flow, document examination, EC findings, legal observations and advocate opinion|உரிமைத் தொடர், ஆவண ஆய்வு, வில்லங்கக் கண்டறிவுகள், சட்டக் குறிப்புகள் மற்றும் வழக்கறிஞர் கருத்து
Land/building calculation, comparables, inspection, photographs and valuer conclusion|நில / கட்டடக் கணக்கீடு, ஒப்பீடுகள், ஆய்வு, புகைப்படங்கள் மற்றும் மதிப்பீட்டாளர் முடிவு
EC coverage, transaction entries, document index and discrepancies|வில்லங்கக் காலம், பரிவர்த்தனைப் பதிவுகள், ஆவண அட்டவணை மற்றும் முரண்பாடுகள்
Defined checks completed, exclusions, source references and approval status|முடித்த சோதனைகள், விலக்குகள், மூலக் குறிப்புகள் மற்றும் ஒப்புதல் நிலை
Report generation preview only. Final issue requires authorized approval.|இது முன்பார்வை மட்டும். இறுதி அறிக்கைக்கு அங்கீகரிக்கப்பட்ட ஒப்புதல் தேவை.
Patta services|பட்டா சேவைகள்
Revenue record assistance|வருவாய்ப் பதிவு உதவி
The portal coordinates document preparation and application tracking; issuance or mutation remains with the revenue authority.|ஆவணத் தயாரிப்பையும் விண்ணப்பக் கண்காணிப்பையும் இத்தளம் ஒருங்கிணைக்கும்; பட்டா வழங்குதலும் பெயர் மாற்றமும் வருவாய்த் துறையின் அதிகாரம்.
Patta application / new patta assistance|புதிய பட்டா விண்ணப்ப உதவி
Patta transfer / name transfer|பட்டா பெயர் மாற்றம்
Joint patta to individual patta assistance|கூட்டுப் பட்டாவிலிருந்து தனிப் பட்டா
Subdivision / separate patta request|உட்பிரிவு / தனிப் பட்டா கோரிக்கை
Patta correction / rectification support|பட்டா திருத்த உதவி
Patta status and document retrieval assistance|பட்டா நிலை மற்றும் ஆவணம் பெற உதவி
New application|புதிய விண்ணப்பம்
Ownership transfer|உரிமை மாற்றம்
Joint ownership changes|கூட்டு உடைமை மாற்றம்
Survey subdivision|சர்வே உட்பிரிவு
Name / extent / classification correction|பெயர் / பரப்பளவு / வகைப்பாடு திருத்தம்
Application tracking|விண்ணப்பக் கண்காணிப்பு
Pathiram / deed-writing services|பத்திரம் எழுதும் சேவைகள்
Drafting & registration support|வரைவு மற்றும் பதிவு உதவி
Drafts should be prepared or reviewed by an authorized deed writer or advocate, with stamp duty and registration requirements validated before execution.|அங்கீகாரம் பெற்ற பத்திர எழுத்தர் அல்லது வழக்கறிஞர் வரைவைத் தயாரிக்க அல்லது ஆய்வு செய்ய வேண்டும்; எழுதிக் கொடுக்கும் முன் முத்திரைத் தீர்வையும் பதிவுத் தேவைகளும் உறுதி செய்யப்பட வேண்டும்.
Sale deed / conveyance deed|கிரையப் பத்திரம்
Agreement of sale|கிரைய ஒப்பந்தம்
Settlement deed / gift deed|செட்டில்மெண்ட் / தானப் பத்திரம்
Partition deed|பாகப் பிரிவினைப் பத்திரம்
Release deed / relinquishment|விடுதலைப் பத்திரம்
Mortgage deed / loan document|அடமானப் பத்திரம் / கடன் ஆவணம்
Lease deed / rental agreement|குத்தகைப் பத்திரம் / வாடகை ஒப்பந்தம்
Power of attorney|பொது அதிகாரப் பத்திரம்
Rectification deed|பிழைத்திருத்தப் பத்திரம்
Cancellation deed|ரத்துப் பத்திரம்
Encumbrance certificate retrieval|வில்லங்கச் சான்றிதழ் பெறுதல்
Document drafting workflow|ஆவண வரைவுப் பணி
New deed-writing request|புதிய பத்திரக் கோரிக்கை
Request ID|கோரிக்கை எண்
Assigned professional|ஒதுக்கப்பட்ட நிபுணர்
Current stage|தற்போதைய கட்டம்
Next action|அடுத்த செயல்
Revenue service coordinator|வருவாய்ச் சேவை ஒருங்கிணைப்பாளர்
Upload latest patta & registered deed|புதிய பட்டாவையும் பதிவான பத்திரத்தையும் பதிவேற்றுக
Awaiting documents|ஆவணங்களுக்குக் காத்திருப்பு
Advocate / deed writer pending|வழக்கறிஞர் / பத்திர எழுத்தர் ஒதுக்கப்படவில்லை
Initial review|முதற்கட்ட ஆய்வு
Confirm parties and consideration|தரப்பினரையும் கிரயத் தொகையையும் உறுதி செய்க
Operations team|செயல்பாட்டுக் குழு
Operations Team|செயல்பாட்டுக் குழு
Download result|முடிவைப் பதிவிறக்குக
Unassigned|ஒதுக்கப்படவில்லை
Request received|கோரிக்கை பெறப்பட்டது
Provide party and transaction details|தரப்பினர் மற்றும் பரிவர்த்தனை விவரங்களை வழங்குக
Drafting instruction checklist|வரைவு அறிவுறுத்தல் பட்டியல்
Finalized document vault|இறுதி ஆவணப் பெட்டகம்
Approved by|ஒப்புதல் அளித்தவர்
File status|கோப்பு நிலை
Issued reports should be immutable. Corrections create a new version with a revision reason and audit history.|வழங்கிய அறிக்கையை மாற்றக்கூடாது. திருத்தங்கள் காரணத்துடனும் தணிக்கைப் பதிவுடனும் புதிய பதிப்பாக உருவாக வேண்டும்.
Confirm instrument type and transaction purpose|பத்திர வகையையும் பரிவர்த்தனை நோக்கத்தையும் உறுதி செய்தல்
Verify identity and capacity of all parties|அனைத்துத் தரப்பினரின் அடையாளத்தையும் தகுதியையும் சரிபார்த்தல்
Validate property schedule against title documents|சொத்து விவர அட்டவணையை உரிமை ஆவணங்களுடன் ஒப்பிடுதல்
Confirm survey number, boundaries, extent and UDS|சர்வே எண், எல்லைகள், பரப்பளவு, UDS உறுதி செய்தல்
Check consideration, payment terms and possession|கிரயத் தொகை, செலுத்தும் விதிமுறை, சுவாதீனம் சரிபார்த்தல்
Review stamp duty and registration fee estimate|முத்திரைத் தீர்வை, பதிவுக் கட்டண மதிப்பீடு ஆய்வு
Professional review and customer approval|நிபுணர் ஆய்வும் வாடிக்கையாளர் ஒப்புதலும்
Execution, registration and final scan upload|எழுதிக் கொடுத்தல், பதிவு செய்தல், இறுதி நகல் பதிவேற்றம்
Property Intelligence Report|சொத்து நுண்ணறிவு அறிக்கை
Awaiting approval|ஒப்புதலுக்குக் காத்திருப்பு
Advocate review pending|வழக்கறிஞர் ஆய்வு நிலுவை
Registered Sale Deed – source|பதிவான கிரையப் பத்திரம் – மூலம்
Original scan|மூல நகல்
Source document|மூல ஆவணம்
Archived|காப்பகத்தில்
Apps|செயலிகள்
Mobile field app for site visits: a clickable wireframe with sample data.|கள ஆய்வுக்கான கைபேசிச் செயலி: மாதிரித் தரவுடன் சொடுக்கிப் பார்க்கக்கூடிய வரைவு.
Clickable prototype|இயங்கும் மாதிரி
All screens|அனைத்துத் திரைகள்
Property Field App|சொத்துக் கள ஆய்வுச் செயலி
How the screens connect|திரைகள் எப்படி இணைகின்றன
Phone has signal|கைபேசியில் சிக்னல் உள்ளது
Job list|பணிப் பட்டியல்
Property detail|சொத்து விவரம்
Site visit form|கள ஆய்வுப் படிவம்
Sync|ஒத்திசைவு
Combined report|ஒருங்கிணைந்த அறிக்கை
Assigned properties with their sync status.|ஒதுக்கப்பட்ட சொத்துகளும் அவற்றின் ஒத்திசைவு நிலையும்.
Legal records pulled in by office staff, past visits and directions.|அலுவலகப் பணியாளர்கள் பெற்ற சட்டப் பதிவுகள், முந்தைய ஆய்வுகள் மற்றும் வழிகாட்டுதல்.
Location, checklist, photos and notes, filled on site and saved offline.|இடம், சரிபார்ப்புப் பட்டியல், படங்கள், குறிப்புகள்: களத்தில் நிரப்பி, இணையமின்றிச் சேமிக்கப்படும்.
Visits saved on the phone are sent when there is signal.|கைபேசியில் சேமித்த ஆய்வுகள் சிக்னல் கிடைத்ததும் அனுப்பப்படும்.
Legal records and field findings merged into one score. Prepared in the office and viewed on the phone.|சட்டப் பதிவுகளும் கள ஆய்வு முடிவுகளும் ஒரே மதிப்பெண்ணாக இணைக்கப்படும். அலுவலகத்தில் தயாரித்து, கைபேசியில் பார்க்கப்படும்.
Property Visits|சொத்து ஆய்வுகள்
Property Details|சொத்து விவரங்கள்
Record Visit|ஆய்வைப் பதிவு செய்க
Property Report|சொத்து அறிக்கை
Visits|ஆய்வுகள்
Online|இணைப்பில்
Offline|இணைப்பில்லை
Back|பின்செல்க
All|அனைத்தும்
Not visited|ஆய்வு செய்யவில்லை
Saved, not synced|சேமிப்பு, ஒத்திசையவில்லை
Synced|ஒத்திசைந்தது
Search visits|ஆய்வுகளைத் தேடுக
Get directions|வழியைக் காட்டு
Legal record summary|சட்டப் பதிவுச் சுருக்கம்
Latest visit|சமீபத்திய ஆய்வு
Patta|பட்டா
Deed match|பத்திரப் பொருத்தம்
Guideline value|வழிகாட்டி மதிப்பு
On file|கோப்பில் உள்ளது
No encumbrance|வில்லங்கம் இல்லை
Matches owner|உரிமையாளருடன் பொருந்துகிறது
Matches record|பதிவுடன் பொருந்துகிறது
Pending review|ஆய்வு நிலுவை
Not received|பெறப்படவில்லை
Construction stage|கட்டுமான நிலை
Boundary matches record|எல்லை பதிவுடன் பொருந்துகிறது
Boundary matches record?|எல்லை பதிவுடன் பொருந்துகிறதா?
Photos attached|இணைத்த படங்கள்
No visit recorded yet.|இன்னும் ஆய்வு பதிவாகவில்லை.
Record a site visit|கள ஆய்வைப் பதிவு செய்க
View combined report|ஒருங்கிணைந்த அறிக்கையைக் காண்க
Occupancy status|குடியிருப்பு நிலை
Under construction|கட்டுமானத்தில்
Needs repair|பழுது தேவை
Owner-occupied|உரிமையாளர் வசிக்கிறார்
Tenant|வாடகைதாரர்
Vacant|காலியாக உள்ளது
Locked|பூட்டியுள்ளது
Yes|ஆம்
No|இல்லை
Unsure|உறுதியில்லை
Photos|படங்கள்
Front|முகப்பு
Interior|உட்புறம்
Notes|குறிப்புகள்
Anything else worth recording|பதிவு செய்ய வேண்டிய வேறு விவரங்கள்
Save visit (offline)|ஆய்வைச் சேமி (இணையமின்றி)
Choose stage, occupancy and boundary to save.|சேமிக்க, கட்டுமானம், குடியிருப்பு, எல்லை ஆகியவற்றைத் தேர்வு செய்க.
Visit saved on the phone.|ஆய்வு கைபேசியில் சேமிக்கப்பட்டது.
All visits synced.|அனைத்து ஆய்வுகளும் ஒத்திசைக்கப்பட்டன.
No signal: visits stay on the phone|சிக்னல் இல்லை: ஆய்வுகள் கைபேசியிலேயே இருக்கும்
Waiting to sync|ஒத்திசைக்கக் காத்திருப்பவை
Everything is synced.|அனைத்தும் ஒத்திசைக்கப்பட்டன.
Sync now|இப்போது ஒத்திசை
The report is available after a site visit.|கள ஆய்வுக்குப் பிறகே அறிக்கை கிடைக்கும்.
Overall confidence score|ஒட்டுமொத்த நம்பக மதிப்பெண்
Legal records + site visit combined|சட்டப் பதிவுகளும் கள ஆய்வும் சேர்ந்தது
Legal check|சட்டச் சரிபார்ப்பு முடிவு
Field visit findings|கள ஆய்வுக் கண்டறிவுகள்
Estimated value|உத்தேச மதிப்பு
Guideline-based|வழிகாட்டி மதிப்பின்படி
Market-adjusted|சந்தை நிலவரப்படி
Download PDF report|PDF அறிக்கையைப் பதிவிறக்குக
Complete the visit checklist|ஆய்வுப் பட்டியலை நிறைவு செய்க
Email|மின்னஞ்சல்
Password|கடவுச்சொல்
Sign in|உள்நுழைக
Sign out|வெளியேறு
Ask your administrator for an account or a new password.|கணக்கு அல்லது புதிய கடவுச்சொல்லுக்கு உங்கள் நிர்வாகியை அணுகவும்.
Please sign in|உள்நுழையவும்
The email or password is not right|மின்னஞ்சல் அல்லது கடவுச்சொல் சரியில்லை
Too many attempts. Try again in a few minutes.|பல முறை முயற்சிக்கப்பட்டது. சில நிமிடங்கள் கழித்து மீண்டும் முயற்சிக்கவும்.
You do not have permission to do this|இதைச் செய்ய உங்களுக்கு அனுமதி இல்லை
Change password|கடவுச்சொல்லை மாற்று
Current password|தற்போதைய கடவுச்சொல்
New password|புதிய கடவுச்சொல்
Password changed.|கடவுச்சொல் மாற்றப்பட்டது.
The current password is not right|தற்போதைய கடவுச்சொல் சரியில்லை
The password needs at least 10 characters, with a capital letter, a small letter and a number|கடவுச்சொல்லில் குறைந்தது 10 எழுத்துகள், ஒரு பெரிய எழுத்து, ஒரு சிறிய எழுத்து, ஒரு எண் இருக்க வேண்டும்
Deed writer|பத்திர எழுத்தர்
Accounts|கணக்குகள்
Services|சேவைகள்
Document templates|ஆவண வார்ப்புருக்கள்
External connections|வெளி இணைப்புகள்
Accounts, services, document templates and connections to outside services.|கணக்குகள், சேவைகள், ஆவண வார்ப்புருக்கள் மற்றும் வெளிச் சேவை இணைப்புகள்.
＋ Add account|＋ கணக்கு சேர்
Add account|கணக்கு சேர்
Disabled|முடக்கப்பட்டது
Edit|திருத்து
Save|சேமி
Accounts are disabled, not deleted, so history stays attributable. No email is sent: give the password to the person yourself.|கணக்குகள் நீக்கப்படாமல் முடக்கப்படுகின்றன; வரலாறு யாருடையது என்பது மாறாது. மின்னஞ்சல் அனுப்பப்படாது: கடவுச்சொல்லை நீங்களே அந்த நபருக்குத் தெரிவிக்கவும்.
Sign-in history|உள்நுழைவு வரலாறு
Latest 30|சமீபத்திய 30
When|எப்போது
Event|நிகழ்வு
Signed in|உள்நுழைந்தார்
Signed out|வெளியேறினார்
Sign-in refused|உள்நுழைவு மறுக்கப்பட்டது
Locked out|தற்காலிகமாகப் பூட்டப்பட்டது
Password changed|கடவுச்சொல் மாற்றப்பட்டது
New password (leave blank to keep)|புதிய கடவுச்சொல் (மாற்ற வேண்டாமெனில் காலியாக விடவும்)
Account is active|கணக்கு செயலில் உள்ளது
Properties this person may see|இவர் பார்க்கக்கூடிய சொத்துகள்
Enter the person's name|நபரின் பெயரை உள்ளிடவும்
That name is already used|அந்தப் பெயர் ஏற்கனவே பயன்பாட்டில் உள்ளது
Enter a valid email address|சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்
That email address is already used|அந்த மின்னஞ்சல் ஏற்கனவே பயன்பாட்டில் உள்ளது
You cannot disable your own account or change your own role|உங்கள் சொந்தக் கணக்கை முடக்கவோ பொறுப்பை மாற்றவோ முடியாது
Services offered|வழங்கப்படும் சேவைகள்
＋ Add service|＋ சேவை சேர்
Add service|சேவை சேர்
Edit service|சேவையைத் திருத்து
Fee (₹)|கட்டணம் (₹)
Days|நாட்கள்
Offered|வழங்கப்படுகிறது
Not offered|வழங்கப்படவில்லை
Service name|சேவையின் பெயர்
Document it drafts|உருவாக்கும் ஆவணம்
Description|விளக்கம்
Turnaround days|முடிக்க ஆகும் நாட்கள்
Offered to customers|வாடிக்கையாளர்களுக்கு வழங்கப்படுகிறது
Deed drafting|பத்திரம் எழுதுதல்
Name the service|சேவைக்குப் பெயரிடவும்
Choose a category|வகையைத் தேர்ந்தெடுக்கவும்
Choose the document type|ஆவண வகையைத் தேர்ந்தெடுக்கவும்
The fee cannot be negative|கட்டணம் எதிர்மறையாக இருக்க முடியாது
Which templates are offered, and which is chosen first|எந்த வார்ப்புருக்கள் வழங்கப்படும், எது முதலில் தேர்வாகும்
Built in|உள்ளமைந்தது
Added by your organisation|உங்கள் நிறுவனம் சேர்த்தது
Default|இயல்புநிலை
Template wording is edited on the Deeds & Documents page.|வார்ப்புரு வாசகத்தைப் பத்திரங்கள் & ஆவணங்கள் பக்கத்தில் திருத்தலாம்.
Keep at least one template for each document type|ஒவ்வொரு ஆவண வகைக்கும் குறைந்தது ஒரு வார்ப்புருவை வைத்திருக்கவும்
Offer the template before making it the default|இயல்புநிலையாக்கும் முன் வார்ப்புருவை வழங்கலில் சேர்க்கவும்
＋ Add connection|＋ இணைப்பு சேர்
Add connection|இணைப்பு சேர்
Configure connection|இணைப்பை அமை
Configure|அமை
Test|சோதி
Testing…|சோதிக்கிறது…
Settings and a connection test only. No feature sends data to these services yet.|அமைப்புகளும் இணைப்புச் சோதனையும் மட்டுமே. எந்த வசதியும் இன்னும் இந்தச் சேவைகளுக்குத் தரவை அனுப்புவதில்லை.
No address set|முகவரி அமைக்கப்படவில்லை
Last test|கடைசிச் சோதனை
Switched on|இயக்கத்தில்
Switched off|அணைக்கப்பட்டுள்ளது
Connection answered.|இணைப்பு பதிலளித்தது.
Connection failed.|இணைப்பு தோல்வி.
Service address|சேவை முகவரி
Sign-in method|அங்கீகார முறை
No key|சாவி இல்லை
API key in a header|தலைப்பில் API சாவி
Bearer token|Bearer டோக்கன்
User name and password|பயனர் பெயரும் கடவுச்சொல்லும்
Time limit (seconds)|கால வரம்பு (விநாடிகள்)
Header name|தலைப்புப் பெயர்
User name|பயனர் பெயர்
Key or password|சாவி அல்லது கடவுச்சொல்
Saved. Leave blank to keep it.|சேமிக்கப்பட்டுள்ளது. மாற்ற வேண்டாமெனில் காலியாக விடவும்.
Remove the saved key|சேமித்த சாவியை நீக்கு
Land records|நில ஆவணங்கள்
Land records (Patta, EC)|நில ஆவணங்கள் (பட்டா, EC)
Court records|நீதிமன்ற ஆவணங்கள்
SMS|குறுஞ்செய்தி
Other|மற்றவை
Name the connection|இணைப்புக்குப் பெயரிடவும்
Choose how to sign in to the service|சேவையில் அங்கீகரிக்கும் முறையைத் தேர்ந்தெடுக்கவும்
Enter a web address starting with https://|https:// எனத் தொடங்கும் இணைய முகவரியை உள்ளிடவும்
Use https so the key is not sent in clear text|சாவி வெளிப்படையாக அனுப்பப்படாதிருக்க https பயன்படுத்தவும்
Give the header name that carries the key|சாவியைக் கொண்டு செல்லும் தலைப்புப் பெயரைத் தரவும்
The address changed, so enter the key again|முகவரி மாறியதால் சாவியை மீண்டும் உள்ளிடவும்
Give the address before switching the connection on|இணைப்பை இயக்கும் முன் முகவரியைத் தரவும்
Enter the key before switching the connection on|இணைப்பை இயக்கும் முன் சாவியை உள்ளிடவும்
Give the address before testing|சோதிக்கும் முன் முகவரியைத் தரவும்
Oldest first.|பழையது முதலில்.
No files are stored yet, and participants cannot sign in: staff preview what each participant would see.|கோப்புகள் இன்னும் சேமிக்கப்படுவதில்லை; பங்கேற்பாளர்கள் உள்நுழைய முடியாது: ஒவ்வொருவரும் என்ன பார்ப்பார்கள் என்பதைப் பணியாளர்கள் முன்னோட்டமிடலாம்.
Review notes, drafts and working history are not included in this view. It is not a clearance of title.|ஆய்வுக் குறிப்புகள், வரைவுகள், பணி வரலாறு ஆகியவை இந்தக் காட்சியில் இல்லை. இது உரிமைத் தெளிவுச் சான்று அல்ல.
Uploaded documents|பதிவேற்றிய ஆவணங்கள்
＋ Upload document|＋ ஆவணம் பதிவேற்று
Upload document|ஆவணம் பதிவேற்று
Upload|பதிவேற்று
PDF, JPG or PNG up to 10 MB. Files are not read automatically: no text extraction is connected.|10 MB வரை PDF, JPG அல்லது PNG. கோப்புகள் தானாகப் படிக்கப்படுவதில்லை: எழுத்துப் பிரித்தெடுப்பு இணைக்கப்படவில்லை.
No document has been uploaded.|எந்த ஆவணமும் பதிவேற்றப்படவில்லை.
No document file has been uploaded.|எந்த ஆவணக் கோப்பும் பதிவேற்றப்படவில்லை.
Uploading files needs the .NET version with sign-in. This version stores no files.|கோப்புப் பதிவேற்றத்திற்கு உள்நுழைவுள்ள .NET பதிப்பு தேவை. இந்தப் பதிப்பு கோப்புகளைச் சேமிப்பதில்லை.
Uploaded|பதிவேற்றப்பட்டது
New version uploaded|புதிய பதிப்பு பதிவேற்றப்பட்டது
Downloaded|பதிவிறக்கப்பட்டது
Rejected|நிராகரிக்கப்பட்டது
Uploaded by|பதிவேற்றியவர்
The same file is also on|இதே கோப்பு இங்கும் உள்ளது
History|வரலாறு
Download|பதிவிறக்கு
Reject|நிராகரி
New version|புதிய பதிப்பு
File|கோப்பு
Parent document|தாய் ஆவணம்
Revenue record|வருவாய்ப் பதிவு
Approval|அனுமதி
Identity|அடையாளம்
Court|நீதிமன்றம்
Choose a file|கோப்பைத் தேர்ந்தெடுக்கவும்
The file is larger than 10 MB|கோப்பு 10 MB-ஐ விடப் பெரியது
Upload the new version against the latest one|சமீபத்திய பதிப்பின் மீது புதிய பதிப்பைப் பதிவேற்றவும்
Only PDF, JPG and PNG files are accepted|PDF, JPG, PNG கோப்புகள் மட்டுமே ஏற்கப்படும்
This file is already uploaded for this property|இந்தக் கோப்பு இச்சொத்திற்கு ஏற்கனவே பதிவேற்றப்பட்டுள்ளது
Document not found|ஆவணம் கிடைக்கவில்லை
The stored file is missing|சேமித்த கோப்பு காணவில்லை
The stored file has changed since it was uploaded|பதிவேற்றிய பின் சேமித்த கோப்பு மாற்றப்பட்டுள்ளது
Someone other than the person who uploaded it must check it|பதிவேற்றியவரைத் தவிர வேறொருவர் சரிபார்க்க வேண்டும்
This document has already been decided|இந்த ஆவணத்தில் ஏற்கனவே முடிவெடுக்கப்பட்டது
Everything below this line is sample data, not your records.|இந்தக் கோட்டுக்குக் கீழுள்ளவை மாதிரித் தரவுகள்; உங்கள் பதிவுகள் அல்ல.
Back to the website|இணையதளத்திற்குத் திரும்பு
Demo requests|செயல்விளக்கக் கோரிக்கைகள்
Received|பெறப்பட்டது
Contact|தொடர்பு
Interested in|ஆர்வம்
Message|செய்தி
Mark handled|கையாளப்பட்டது எனக் குறி
Handled|கையாளப்பட்டது
New|புதியது
Requests from the website form. No email is sent when one arrives.|இணையதளப் படிவக் கோரிக்கைகள். புதிய கோரிக்கை வரும்போது மின்னஞ்சல் அனுப்பப்படாது.
Encumbrance register|வில்லங்கப் பதிவேடு
Court case register|நீதிமன்ற வழக்குப் பதிவேடு
Approval register|அனுமதிப் பதிவேடு
＋ Add record|＋ பதிவு சேர்
Entered by your team from documents. No registry or court is searched automatically.|உங்கள் குழு ஆவணங்களிலிருந்து பதிவிடுவது. பதிவு அலுவலகமோ நீதிமன்றமோ தானாகத் தேடப்படுவதில்லை.
Nothing has been recorded. This does not mean there is nothing to find.|எதுவும் பதிவாகவில்லை. இதனால் எதுவும் இல்லை என்று பொருளல்ல.
What was found|கண்டறிந்தது
Reference number|குறிப்பு எண்
Searched from|தேடிய தொடக்கத் தேதி
Searched up to|தேடிய இறுதித் தேதி
Valid or decided until|செல்லுபடி அல்லது தீர்ப்புத் தேதி
In favour of|யாருக்குச் சாதகமாக
Amount (₹)|தொகை (₹)
None yet|இன்னும் இல்லை
A record can be verified only when its supporting document has been uploaded and verified.|ஆதார ஆவணம் பதிவேற்றப்பட்டுச் சரிபார்க்கப்பட்ட பிறகே பதிவைச் சரிபார்க்க முடியும்.
Nothing adverse|பாதகம் எதுவுமில்லை
Search with no encumbrance|வில்லங்கம் இல்லாத் தேடல்
Court attachment|நீதிமன்றப் பற்றுகை
Release or discharge|விடுதலை அல்லது தீர்வு
Other charge|பிற சுமை
Search with no case found|வழக்கு இல்லாத் தேடல்
Civil suit|உரிமையியல் வழக்கு
Criminal complaint|குற்றவியல் புகார்
Acquisition proceeding|நிலம் கையகப்படுத்தல் நடவடிக்கை
Revenue dispute|வருவாய்த் தகராறு
Other proceeding|பிற நடவடிக்கை
Building plan|கட்டட வரைபட அனுமதி
Layout approval|மனைப்பிரிவு அனுமதி
Property tax receipt|சொத்து வரி ரசீது
Other approval|பிற அனுமதி
Choose the type of record|பதிவின் வகையைத் தேர்ந்தெடுக்கவும்
Choose what was found|கண்டறிந்ததைத் தேர்ந்தெடுக்கவும்
Enter the date; it cannot be in the future|தேதியை உள்ளிடவும்; அது எதிர்காலத்தில் இருக்க முடியாது
The period ends before it starts|காலம் தொடங்கும் முன்பே முடிகிறது
Enter the date up to which the records were searched|எந்தத் தேதி வரை தேடப்பட்டது என்பதை உள்ளிடவும்
Name the office, court or authority|அலுவலகம், நீதிமன்றம் அல்லது அமைப்பின் பெயரைத் தரவும்
The amount must be a number|தொகை எண்ணாக இருக்க வேண்டும்
Choose a current document of this property|இச்சொத்தின் நடப்பு ஆவணத்தைத் தேர்ந்தெடுக்கவும்
Record not found|பதிவு கிடைக்கவில்லை
Someone other than the person who recorded it must verify it|பதிவிட்டவரைத் தவிர வேறொருவர் சரிபார்க்க வேண்டும்
This record has already been decided|இப்பதிவில் ஏற்கனவே முடிவெடுக்கப்பட்டது
Link a verified document before verifying this record|சரிபார்க்கும் முன் சரிபார்க்கப்பட்ட ஆவணத்தை இணைக்கவும்
Transaction readiness checklist|பரிவர்த்தனைத் தயார்நிலைப் பட்டியல்
All items recorded|அனைத்தும் பதிவானவை
Items outstanding|நிலுவை உள்ளது
From records in this portal only. It is not a legal opinion or a clearance of title.|இத்தளத்தின் பதிவுகளிலிருந்து மட்டுமே. இது சட்டக் கருத்தோ உரிமைத் தெளிவுச் சான்றோ அல்ல.
Checklist items complete|முடிந்த பட்டியல் உருப்படிகள்
Done|முடிந்தது
Outstanding|நிலுவை
Ownership transfers are recorded|உரிமை மாற்றங்கள் பதிவாகியுள்ளன
Every recorded transfer is verified|பதிவான எல்லா மாற்றங்களும் சரிபார்க்கப்பட்டன
No serious title observation is open|கடுமையான உரிமைக் குறிப்பு நிலுவையில் இல்லை
A document has been uploaded and verified|ஓர் ஆவணம் பதிவேற்றிச் சரிபார்க்கப்பட்டது
A verified encumbrance record covers the last six months|சரிபார்த்த வில்லங்கப் பதிவு கடந்த ஆறு மாதங்களை உள்ளடக்குகிறது
No encumbrance is open|நிலுவை வில்லங்கம் இல்லை
A court record search is verified|நீதிமன்றப் பதிவுத் தேடல் சரிபார்க்கப்பட்டது
No court case is open|நிலுவை வழக்கு இல்லை
Approvals are verified and none is outstanding|அனுமதிகள் சரிபார்க்கப்பட்டன; எதுவும் நிலுவையில் இல்லை
The legal due diligence report is finalized|சட்ட ஆய்வறிக்கை இறுதியானது
The valuation report is finalized|மதிப்பீட்டு அறிக்கை இறுதியானது
Record|பதிவு
Registers and the readiness checklist need the .NET version with sign-in.|பதிவேடுகளுக்கும் தயார்நிலைப் பட்டியலுக்கும் உள்நுழைவுள்ள .NET பதிப்பு தேவை.
Valuations|மதிப்பீடுகள்
Survey results|நில அளவை முடிவுகள்
Survey observations|நில அளவைக் குறிப்புகள்
Nothing has been recorded.|எதுவும் பதிவாகவில்லை.
Basis of value|மதிப்பின் அடிப்படை
Distress sale value|அவசர விற்பனை மதிப்பு
Insurance value|காப்பீட்டு மதிப்பு
Method|முறை
Sales comparison|விற்பனை ஒப்பீடு
Land and building|நிலமும் கட்டடமும்
Cost|செலவு முறை
Income|வருமான முறை
Land area (sq.ft)|நிலப் பரப்பு (ச.அடி)
Land rate (₹ per sq.ft)|நில விலை (ச.அடிக்கு ₹)
Building value (₹)|கட்டட மதிப்பு (₹)
Value concluded (₹)|முடிவான மதிப்பு (₹)
Date of sale|விற்பனைத் தேதி
Area (sq.ft)|பரப்பு (ச.அடி)
Price (₹)|விலை (₹)
Source of the figure|விவரத்தின் ஆதாரம்
Adjustment and reason|சரிசெய்தலும் காரணமும்
Physical measurement|நேரடி அளவீடு
Total station|Total station அளவீடு
GPS|GPS
Revenue sketch check|வருவாய் வரைபடச் சரிபார்ப்பு
Survey date|அளவைத் தேதி
Measured extent (sq.ft)|அளந்த பரப்பு (ச.அடி)
North boundary observed|வடக்கு எல்லை
South boundary observed|தெற்கு எல்லை
East boundary observed|கிழக்கு எல்லை
West boundary observed|மேற்கு எல்லை
Encroachment|ஆக்கிரமிப்பு
None seen|காணப்படவில்லை
Possible|இருக்கலாம்
Confirmed|உறுதி
Latitude|அட்சரேகை
Longitude|தீர்க்கரேகை
Complete the required fields|தேவையான விவரங்களை நிரப்பவும்
Enter a number|எண்ணை உள்ளிடவும்
Enter a number above zero|பூஜ்ஜியத்திற்கு மேற்பட்ட எண்ணை உள்ளிடவும்
Valuation and survey records need the .NET version with sign-in.|மதிப்பீடு, நில அளவைப் பதிவுகளுக்கு உள்நுழைவுள்ள .NET பதிப்பு தேவை.
In the document|ஆவணத்தில்
Include|சேர்
Automatic: when details are entered|தானாக: விவரம் உள்ளிட்டால் சேர்
Always include|எப்போதும் சேர்
Leave out|விட்டுவிடு
Left out|விடப்பட்டது
Left out of the document|ஆவணத்தில் சேர்க்கப்படாதவை
Not mentioned because blank|விவரம் இல்லாததால் குறிப்பிடப்படாதவை
Text reading (OCR) is not set up yet|உரை வாசிப்பு (OCR) இன்னும் அமைக்கப்படவில்லை
The text could not be read|உரையை வாசிக்க முடியவில்லை
Read text|உரையை வாசி
Text read|உரை வாசிக்கப்பட்டது
Read by software. Check every value against the document; nothing here has been recorded.|மென்பொருள் வாசித்தது. ஒவ்வொரு விவரத்தையும் ஆவணத்துடன் சரிபார்க்கவும்; இங்குள்ள எதுவும் பதிவாகவில்லை.
Confidence|நம்பகத்தன்மை
Page|பக்கம்
PDF, JPG or PNG up to 10 MB.|PDF, JPG அல்லது PNG, 10 MB வரை.
Enter manually|நேரடியாக உள்ளிடு
From scanned copy|ஸ்கேன் நகலிலிருந்து
Register Patta|பட்டாவைப் பதிவு செய்க
How to enter|உள்ளிடும் முறை
Scanned copy (PDF, JPG or PNG)|ஸ்கேன் நகல் (PDF, JPG அல்லது PNG)
Reading the copy is not connected yet. Type the values while looking at it.|நகலைப் படிக்கும் வசதி இன்னும் இணைக்கப்படவில்லை. நகலைப் பார்த்து மதிப்புகளை உள்ளிடவும்.
From TN Patta page|தமிழ்நாடு பட்டா பக்கத்திலிருந்து
Nothing is saved or sent yet. Filled values stay on this screen.|இன்னும் எதுவும் சேமிக்கப்படவோ அனுப்பப்படவோ இல்லை. நிரப்பிய மதிப்புகள் இந்தத் திரையில் மட்டுமே இருக்கும்.
and view your Patta with your mobile number and OTP.|சென்று, உங்கள் கைப்பேசி எண், OTP மூலம் பட்டாவைப் பாருங்கள்.
On the page that shows the Patta, press Ctrl+A and then Ctrl+C.|பட்டா தெரியும் பக்கத்தில் Ctrl+A, பிறகு Ctrl+C அழுத்தவும்.
Click in the box below and press Ctrl+V. The details fill in by themselves.|கீழே உள்ள பெட்டியில் சொடுக்கி Ctrl+V அழுத்தவும். விவரங்கள் தானாக நிரம்பும்.
Copied Patta page|நகலெடுத்த பட்டா பக்கம்
This does not look like the Patta page. Copy the whole page and paste it again.|இது பட்டா பக்கம் போல் இல்லை. முழுப் பக்கத்தையும் நகலெடுத்து மீண்டும் ஒட்டவும்.
Filled from your Patta page. Check each value.|உங்கள் பட்டா பக்கத்திலிருந்து நிரப்பப்பட்டது. ஒவ்வொரு மதிப்பையும் சரிபார்க்கவும்.
Only part of the page was read. Fill the empty boxes yourself.|பக்கத்தின் ஒரு பகுதி மட்டுமே படிக்கப்பட்டது. காலியான பெட்டிகளை நீங்களே நிரப்பவும்.
Signed by|கையொப்பமிட்டவர்
Signed on|கையொப்பமிட்ட நாள்
Relative's name|உறவினர் பெயர்
Wife of|மனைவி
Husband of|கணவர்
Son of|மகன்
Daughter of|மகள்
Father of|தந்தை
Mother of|தாய்
Guardian of|காப்பாளர்
Tax (rupees)|தீர்வை (ரூபாய்)
＋ Add owner|＋ உரிமையாளரைச் சேர்
Upload EC (PDF)|வில்லங்கச் சான்றைப் பதிவேற்று (PDF)
Reading the certificate…|சான்று படிக்கப்படுகிறது…
Use the PDF downloaded from TNREGINET. It is read to fill this form and is not kept.|TNREGINET-லிருந்து பதிவிறக்கிய PDF-ஐப் பயன்படுத்தவும். இப்படிவத்தை நிரப்ப மட்டுமே படிக்கப்படும்; சேமிக்கப்படாது.
Entries read|படித்த பதிவுகள்
Find your entry|உங்கள் பதிவைத் தேடுங்கள்
Document number, plot or name|ஆவண எண், மனை எண் அல்லது பெயர்
Entry|பதிவு
Choose your entry|உங்கள் பதிவைத் தேர்ந்தெடுக்கவும்
Plot|மனை
Fields filled. Check each one before saving. The PIN code is not in the EC.|புலங்கள் நிரப்பப்பட்டன. சேமிக்கும் முன் ஒவ்வொன்றையும் சரிபார்க்கவும். அஞ்சல் குறியீடு வில்லங்கச் சான்றில் இல்லை.
Choose the PDF downloaded from TNREGINET|TNREGINET-லிருந்து பதிவிறக்கிய PDF-ஐத் தேர்ந்தெடுக்கவும்
No entries could be read. Use the certificate PDF as downloaded, not a scan or photo.|பதிவுகள் எதையும் படிக்க முடியவில்லை. ஸ்கேன் அல்லது புகைப்படம் அல்லாமல், பதிவிறக்கிய PDF சான்றையே பயன்படுத்தவும்.
The file is larger than 5 MB|கோப்பு 5 MB-ஐ விடப் பெரியது
Projects|திட்டங்கள்
Project|திட்டம்
Property work managed as one job: team, workflow and history.|சொத்துப் பணிகளை ஒரே வேலையாக நிர்வகிக்கவும்: குழு, பணிப்பாய்வு, வரலாறு.
New project|புதிய திட்டம்
My work|என் பணிகள்
Step|படி
Due date|முடிக்க வேண்டிய நாள்
To do|செய்ய வேண்டியது
Do|செய்க
Nothing is waiting for you.|உங்களுக்காக எதுவும் காத்திருக்கவில்லை.
All projects|அனைத்துத் திட்டங்கள்
Client|வாடிக்கையாளர்
Current step|தற்போதைய படி
Steps approved|ஒப்புதல் பெற்ற படிகள்
Project name|திட்டப் பெயர்
Project manager|திட்ட மேலாளர்
Properties in this project|இத்திட்டத்தில் உள்ள சொத்துகள்
Create project|திட்டத்தை உருவாக்கு
Project created.|திட்டம் உருவாக்கப்பட்டது.
Acting as (preview, no sign-in)|யாராகச் செயல்படுகிறீர் (முன்னோட்டம், உள்நுழைவு இல்லை)
Choose a person|ஒருவரைத் தேர்ந்தெடுக்கவும்
Assign|ஒதுக்கு
Start|தொடங்கு
Submit|சமர்ப்பி
Return|திருப்பி அனுப்பு
Put on hold|நிறுத்தி வை
Resume|தொடர்
Not assigned|ஒதுக்கப்படவில்லை
Waits for the earlier steps|முந்தைய படிகளுக்காகக் காத்திருக்கிறது
The result is not open to your role on this project.|இத்திட்டத்தில் உங்கள் பங்குக்கு இந்த முடிவைப் பார்க்க அனுமதி இல்லை.
Add a team member with this role first.|முதலில் இந்தப் பங்கில் ஒரு குழு உறுப்பினரைச் சேர்க்கவும்.
Value in rupees|ரூபாயில் மதிப்பு
What was done|என்ன செய்யப்பட்டது
Back to projects|திட்டங்களுக்குத் திரும்பு
Progress|முன்னேற்றம்
steps approved|படிகளுக்கு ஒப்புதல்
Workflow|பணிப்பாய்வு
Team|குழு
Role on this project|இத்திட்டத்தில் பங்கு
Add to team|குழுவில் சேர்
Add a property|சொத்தைச் சேர்
Choose a property|சொத்தைத் தேர்ந்தெடுக்கவும்
Add|சேர்
Submitted|சமர்ப்பிக்கப்பட்டது
Returned|திருப்பி அனுப்பப்பட்டது
On hold|நிறுத்தி வைக்கப்பட்டது
Lead|தொடக்க நிலை
Screening|பரிசீலனை
Pricing|விலை மதிப்பீடு
Field investigation|கள ஆய்வு
Evaluation|மதிப்பாய்வு
Approved for pursuit|தொடர ஒப்புதல் பெற்றது
Negotiation|பேச்சுவார்த்தை
Partially acquired|பகுதியாக வாங்கப்பட்டது
Acquired|வாங்கப்பட்டது
Dropped|கைவிடப்பட்டது
Field worker|களப் பணியாளர்
Property valuer|சொத்து மதிப்பீட்டாளர்
Bank valuer|வங்கி மதிப்பீட்டாளர்
Project participant|திட்டப் பங்கேற்பாளர்
Collect documents|ஆவணங்களைச் சேகரித்தல்
Survey and site visit|நில அளவை மற்றும் கள ஆய்வு
Bank valuation|வங்கி மதிப்பீடு
Owner review and close|உரிமையாளர் பரிசீலனையும் நிறைவும்
Project created|திட்டம் உருவாக்கப்பட்டது
Property added|சொத்து சேர்க்கப்பட்டது
Property removed|சொத்து நீக்கப்பட்டது
Member added|உறுப்பினர் சேர்க்கப்பட்டார்
Member removed|உறுப்பினர் நீக்கப்பட்டார்
Assigned|ஒதுக்கப்பட்டது
Started|தொடங்கப்பட்டது
Resumed|தொடரப்பட்டது
Document added|ஆவணம் சேர்க்கப்பட்டது
Document downloaded|ஆவணம் பதிவிறக்கப்பட்டது
Document withdrawn|ஆவணம் திரும்பப் பெறப்பட்டது
Project not found|திட்டம் கிடைக்கவில்லை
Name the project|திட்டத்திற்குப் பெயரிடவும்
Name the project manager|திட்ட மேலாளரின் பெயரைத் தரவும்
Choose registered properties|பதிவு செய்த சொத்துகளைத் தேர்ந்தெடுக்கவும்
Choose a person who has an account|கணக்கு உள்ள ஒருவரைத் தேர்ந்தெடுக்கவும்
Only the project manager can do this|திட்ட மேலாளர் மட்டுமே இதைச் செய்ய முடியும்
This property is already in the project|இந்தச் சொத்து ஏற்கனவே திட்டத்தில் உள்ளது
This person does not have that role|இவருக்கு அந்தப் பங்கு இல்லை
A project needs a manager|திட்டத்திற்கு ஒரு மேலாளர் தேவை
Give their open steps to someone else first|முதலில் அவரது நிலுவைப் படிகளை வேறொருவருக்கு ஒதுக்கவும்
This person already has that role|இவருக்கு ஏற்கனவே அந்தப் பங்கு உள்ளது
This cannot be done now|இதை இப்போது செய்ய முடியாது
Choose a team member with the right role|சரியான பங்கு உள்ள குழு உறுப்பினரைத் தேர்ந்தெடுக்கவும்
Enter a real due date|சரியான நாளை உள்ளிடவும்
Write what was done|என்ன செய்யப்பட்டது என எழுதவும்
Enter the value in rupees|ரூபாயில் மதிப்பை உள்ளிடவும்
Someone else changed this step. Reload and try again.|வேறொருவர் இப்படியை மாற்றியுள்ளார். மீண்டும் ஏற்றி முயற்சிக்கவும்.
Choose the step|படியைத் தேர்ந்தெடுக்கவும்
Your role on this project does not allow this|இத்திட்டத்தில் உங்கள் பங்கு இதை அனுமதிக்கவில்லை
Other worker|பிற பணியாளர்
Edit step|படியைத் திருத்து
Remove step|படியை நீக்கு
Step name|படியின் பெயர்
Who can do this step|இப்படியை யார் செய்யலாம்
This step records a value in rupees|இப்படி ரூபாயில் ஒரு மதிப்பைப் பதிவு செய்கிறது
Its documents are open to the whole team|இதன் ஆவணங்களை முழுக் குழுவும் பார்க்கலாம்
Save step|படியைச் சேமி
Cancel|ரத்து செய்
Add step|படியைச் சேர்
Workflow steps|பணிப்பாய்வுப் படிகள்
Standard steps (can be changed later)|வழக்கமான படிகள் (பின்னர் மாற்றலாம்)
Same as|இதைப் போலவே
Step added|படி சேர்க்கப்பட்டது
Step changed|படி மாற்றப்பட்டது
Step removed|படி நீக்கப்பட்டது
Work has begun on this step, so it cannot be changed|இப்படியில் பணி தொடங்கிவிட்டதால் மாற்ற முடியாது
A project needs at least one step|திட்டத்திற்குக் குறைந்தது ஒரு படி தேவை
A project can have 30 steps|ஒரு திட்டத்தில் 30 படிகள் வரை இருக்கலாம்
Name the step|படிக்குப் பெயரிடவும்
Choose who can do this step|இப்படியை யார் செய்யலாம் எனத் தேர்ந்தெடுக்கவும்
Enter a stage from 1 to 20|1 முதல் 20 வரையான கட்ட எண்ணை உள்ளிடவும்
Choose a project to copy the steps from|படிகளை நகலெடுக்க ஒரு திட்டத்தைத் தேர்ந்தெடுக்கவும்
Open projects|திட்டங்களைத் திற
Not in a project|எந்தத் திட்டத்திலும் இல்லை
Properties and the work on them: team, workflow and history.|சொத்துகளும் அவற்றின் பணிகளும்: குழு, பணிப்பாய்வு, வரலாறு.
Land rate per sq.ft (₹)|ஒரு ச.அடி மனை விலை (₹)
Guideline value per sq.ft (₹)|ஒரு ச.அடி வழிகாட்டி மதிப்பு (₹)
Building area (sq.ft)|கட்டடப் பரப்பு (ச.அடி)
Building rate per sq.ft (₹)|ஒரு ச.அடி கட்டட விலை (₹)
Depreciation (%)|தேய்மானம் (%)
Forced sale value (% of market)|கட்டாய விற்பனை மதிப்பு (சந்தை மதிப்பில் %)
Inspected on|ஆய்வு செய்த நாள்
North boundary|வடக்கு எல்லை
South boundary|தெற்கு எல்லை
East boundary|கிழக்கு எல்லை
West boundary|மேற்கு எல்லை
Overdue by days|தாமதமான நாட்கள்
Valuation report|மதிப்பீட்டு அறிக்கை
Open map|வரைபடத்தைத் திற
Add my location|என் இருப்பிடத்தைச் சேர்
The location could not be read.|இருப்பிடத்தைப் படிக்க முடியவில்லை.
Optional, for a site visit.|விரும்பினால், கள ஆய்வுக்கு.
Loans and charges|கடன்களும் அடமானங்களும்
Released|விடுவிக்கப்பட்டது
Release date|விடுவித்த நாள்
No loan is recorded here. This does not show that there is none.|இங்கு கடன் எதுவும் பதிவாகவில்லை. இதனால் கடன் இல்லை என்று பொருளாகாது.
Lender|கடன் வழங்குபவர்
Loan amount (₹)|கடன் தொகை (₹)
Loan date|கடன் நாள்
Record loan|கடனைப் பதிவு செய்
Back to the project|திட்டத்திற்குத் திரும்பு
Print or save as PDF|அச்சிடு அல்லது PDF ஆகச் சேமி
Draft: not yet approved.|வரைவு: இன்னும் ஒப்புதல் பெறவில்லை.
Building value|கட்டட மதிப்பு
Guideline value of land|மனையின் வழிகாட்டி மதிப்பு
Forced sale value|கட்டாய விற்பனை மதிப்பு
Remarks|குறிப்புரை
Prepared by|தயாரித்தவர்
Areas, rates and boundaries are as entered by the valuer. LandIntel works out the totals and does not certify the value.|பரப்பு, விலை, எல்லைகள் மதிப்பீட்டாளர் உள்ளிட்டவை. LandIntel கூட்டுத்தொகையை மட்டும் கணக்கிடுகிறது; மதிப்புக்குச் சான்றளிக்கவில்லை.
Signature|கையொப்பம்
Enter areas, rates and percentages as numbers|பரப்பு, விலை, சதவீதங்களை எண்களாக உள்ளிடவும்
Enter the land area or the building area|மனைப் பரப்பு அல்லது கட்டடப் பரப்பை உள்ளிடவும்
Enter a rate for each area|ஒவ்வொரு பரப்புக்கும் விலையை உள்ளிடவும்
A percentage cannot be more than 100|சதவீதம் 100-ஐ மீறக்கூடாது
Enter the inspection date; it cannot be in the future|ஆய்வு நாளை உள்ளிடவும்; எதிர்கால நாளாக இருக்கக்கூடாது
Loan not found|கடன் கிடைக்கவில்லை
This loan is already released|இக்கடன் ஏற்கனவே விடுவிக்கப்பட்டது
Enter the release date|விடுவித்த நாளை உள்ளிடவும்
Choose a property of this project|இத்திட்டத்தின் சொத்து ஒன்றைத் தேர்ந்தெடுக்கவும்
Name the lender|கடன் வழங்குபவரின் பெயரைத் தரவும்
Enter the loan amount|கடன் தொகையை உள்ளிடவும்
Enter the loan date; it cannot be in the future|கடன் நாளை உள்ளிடவும்; எதிர்கால நாளாக இருக்கக்கூடாது
Loan recorded|கடன் பதிவு செய்யப்பட்டது
Loan released|கடன் விடுவிக்கப்பட்டது
Records on file|பதிவில் உள்ளவை
Not yet completed|இன்னும் முடிக்கப்படாதவை
Sample figures|மாதிரி எண்கள்
Also found in:|இவற்றிலும் உள்ளது:
Show properties of|சொத்துகளைக் காட்டு:
Property added to the project.|சொத்து திட்டத்தில் சேர்க்கப்பட்டது.
Preview as (there is no sign-in here)|இவராகப் பார் (இங்கு உள்நுழைவு இல்லை)
Only an administrator can create a project|நிர்வாகி மட்டுமே திட்டத்தை உருவாக்க முடியும்
Only an administrator appoints or removes a project manager|நிர்வாகி மட்டுமே திட்ட மேலாளரை நியமிக்கவோ நீக்கவோ முடியும்
One person cannot be both the property valuer and the bank valuer|ஒருவரே சொத்து மதிப்பீட்டாளராகவும் வங்கி மதிப்பீட்டாளராகவும் இருக்க முடியாது
Read a scanned document with AI|ஸ்கேன் செய்த ஆவணத்தை AI மூலம் படிக்கவும்
I agree to send this file to an outside AI service (Anthropic) to be read, and I have permission to share it.|இந்தக் கோப்பைப் படிப்பதற்காக வெளி AI சேவைக்கு (Anthropic) அனுப்ப ஒப்புக்கொள்கிறேன்; அதைப் பகிர எனக்கு அனுமதி உண்டு.
⇪ Upload scan (PDF or photo)|⇪ ஸ்கேன் பதிவேற்றம் (PDF அல்லது படம்)
Reading the document…|ஆவணம் படிக்கப்படுகிறது…
Fields filled by AI. It can be wrong: check every one against the document before saving.|AI புலங்களை நிரப்பியது. தவறு இருக்கலாம்: சேமிக்கும் முன் ஒவ்வொன்றையும் ஆவணத்துடன் சரிபார்க்கவும்.
No property details were found in this document.|இந்த ஆவணத்தில் சொத்து விவரங்கள் எதுவும் கிடைக்கவில்லை.
Check these:|இவற்றைச் சரிபார்க்கவும்:
Text read from the document|ஆவணத்திலிருந்து படிக்கப்பட்ட உரை
AI reading is not set up. An API key is needed.|AI வாசிப்பு அமைக்கப்படவில்லை. API சாவி தேவை.
The AI service is busy. Try again in a minute.|AI சேவை பரபரப்பாக உள்ளது. ஒரு நிமிடம் கழித்து முயலவும்.
The document could not be read|ஆவணத்தைப் படிக்க முடியவில்லை
The AI service declined to read this document|AI சேவை இந்த ஆவணத்தைப் படிக்க மறுத்தது
The document is too long to read at once. Send fewer pages.|ஒரே முறையில் படிக்க ஆவணம் மிக நீளமானது. குறைவான பக்கங்களை அனுப்பவும்.
Agree to send the file to the AI service first|முதலில் கோப்பை AI சேவைக்கு அனுப்ப ஒப்புக்கொள்ளவும்
The file is too large: 10 MB for a PDF, 5 MB for a picture|கோப்பு மிகப் பெரியது: PDF 10 MB, படம் 5 MB
This file will be sent to an outside AI service to be read. Continue only if you have permission to share it.|இந்தக் கோப்பு படிப்பதற்காக வெளி AI சேவைக்கு அனுப்பப்படும். பகிர அனுமதி இருந்தால் மட்டுமே தொடரவும்.
Send and read|அனுப்பிப் படிக்கவும்
Open TN Patta site|தமிழ்நாடு பட்டா இணையதளத்தைத் திற
Unit of extent|பரப்பளவு அலகு
Land type|நில வகை
＋ Add survey number|＋ சர்வே எண் சேர்
Preview (not saved)|முன்பார்வை (சேமிக்கப்படவில்லை)
Hectare - Are|ஹெக்டேர் - ஏர்
Square metre|சதுர மீட்டர்
Square foot|சதுர அடி
Cent|சென்ட்
Acre|ஏக்கர்
Wet (Nanjai)|நஞ்சை
Dry (Punjai)|புஞ்சை
Natham|நத்தம்
Owner name|உரிமையாளர் பெயர்
Project type|திட்ட வகை
Steps of the project type (can be changed later)|திட்ட வகையின் படிகள் (பின்னர் மாற்றலாம்)
Applies to|யாருக்கானது
The whole project|முழுத் திட்டம்
Whole project|முழுத் திட்டம்
Every property|ஒவ்வொரு சொத்தும்
General|பொது
Due diligence|உரிய ஆய்வு
Patta and revenue records|பட்டா மற்றும் வருவாய்ப் பதிவுகள்
Loan and mortgage|கடன் மற்றும் அடமானம்
The standard steps, once for the whole project.|முழுத் திட்டத்திற்கும் ஒருமுறை வரும் வழக்கமான படிகள்.
A market value for each property, with an independent bank valuation.|ஒவ்வொரு சொத்துக்கும் சந்தை மதிப்பு, தனியான வங்கி மதிப்பீட்டுடன்.
Legal and title checks on each property before a purchase.|வாங்கும் முன் ஒவ்வொரு சொத்தின் சட்ட மற்றும் உரிமை ஆய்வு.
Getting or correcting the patta of each property.|ஒவ்வொரு சொத்தின் பட்டாவைப் பெறுதல் அல்லது திருத்துதல்.
Checks and charge registration for each property offered as security.|பிணையாக வழங்கப்படும் ஒவ்வொரு சொத்துக்கும் சரிபார்ப்பும் அடமானப் பதிவும்.
Check online records and A-register|இணையப் பதிவுகள் மற்றும் ஏ-பதிவேட்டைச் சரிபார்த்தல்
File the patta application|பட்டா விண்ணப்பத்தைத் தாக்கல் செய்தல்
Follow up the field inspection|களஆய்வைத் தொடர்தல்
Patta received and close|பட்டா பெறப்பட்டு முடித்தல்
EC and title chain review|வில்லங்கச் சான்றும் உரிமைத் தொடரும் ஆய்வு
Charge registration|அடமானப் பதிவு
Release and close|விடுவித்து முடித்தல்
Work has begun on this property, so it cannot be removed|இந்தச் சொத்தில் பணி தொடங்கிவிட்டதால் அதை நீக்க முடியாது
Choose a property of this project|இந்தத் திட்டத்தின் சொத்தைத் தேர்ந்தெடுக்கவும்
This project has no properties yet|இந்தத் திட்டத்தில் இன்னும் சொத்துகள் இல்லை
A project can have 99 steps|ஒரு திட்டத்தில் 99 படிகள் வரை இருக்கலாம்
Choose a project type|திட்ட வகையைத் தேர்ந்தெடுக்கவும்
Project types|திட்ட வகைகள்
Pre-defined types are fixed. Make a custom type from nothing or from any type, and change its steps. A step can be for each property or the whole project, and can be limited to some kinds of property.|ஒரு திட்டம் தொடங்கும் படிகள். ஒரு படி ஒவ்வொரு சொத்துக்கும் அல்லது முழுத் திட்டத்திற்கும் இருக்கலாம்; சில வகைச் சொத்துகளுக்கு மட்டும் வரையறுக்கவும் முடியும்.
Name of the project type|திட்ட வகையின் பெயர்
Save project type|திட்ட வகையைச் சேமி
Project type saved.|திட்ட வகை சேமிக்கப்பட்டது.
Project type removed.|திட்ட வகை நீக்கப்பட்டது.
projects|திட்டங்கள்
Only for|இவற்றுக்கு மட்டும்
Each property|ஒவ்வொரு சொத்தும்
Only for these kinds of property (none chosen: all)|இந்த வகைச் சொத்துகளுக்கு மட்டும் (எதுவும் தேர்ந்தெடுக்காவிட்டால்: அனைத்தும்)
Projects already made keep the steps they have. A change applies to projects made afterwards.|ஏற்கெனவே உருவாக்கிய திட்டங்கள் தங்களிடம் உள்ள படிகளையே வைத்திருக்கும். மாற்றம் பின்னர் உருவாக்கும் திட்டங்களுக்கே பொருந்தும்.
Name the project type|திட்ட வகைக்குப் பெயரிடுங்கள்
A project type needs at least one step|ஒரு திட்ட வகைக்குக் குறைந்தது ஒரு படி வேண்டும்
A project type can have 30 steps|ஒரு திட்ட வகையில் 30 படிகள் வரை இருக்கலாம்
Name every step|ஒவ்வொரு படிக்கும் பெயரிடுங்கள்
Choose who can do each step|ஒவ்வொரு படியையும் யார் செய்யலாம் என்பதைத் தேர்ந்தெடுங்கள்
Only an administrator can do this|இதை நிர்வாகி மட்டுமே செய்யலாம்
Projects use this type, so it cannot be removed|திட்டங்கள் இந்த வகையைப் பயன்படுத்துவதால் இதை நீக்க முடியாது
Project type not found|திட்ட வகை கிடைக்கவில்லை
＋ New custom type|＋ புதிய தனிப்பயன் வகை
New custom type|புதிய தனிப்பயன் வகை
Pre-defined|முன்வரையறுத்தது
Custom|தனிப்பயன்
Based on|அடிப்படை
Make a custom type from this|இதிலிருந்து தனிப்பயன் வகையை உருவாக்கு
Start from|இதிலிருந்து தொடங்கு
Nothing: a blank type|எதுவுமில்லை: வெற்று வகை
The steps below are copied from the type you started from. Changing them does not change that type.|கீழுள்ள படிகள் நீங்கள் தொடங்கிய வகையிலிருந்து நகலெடுக்கப்பட்டவை. அவற்றை மாற்றினாலும் அந்த வகை மாறாது.
A pre-defined type cannot be changed. Make a custom type based on it|முன்வரையறுத்த வகையை மாற்ற முடியாது. அதன் அடிப்படையில் தனிப்பயன் வகையை உருவாக்குங்கள்
A pre-defined type cannot be removed|முன்வரையறுத்த வகையை நீக்க முடியாது
Choose a type to base this on|இதற்கு அடிப்படையாகும் வகையைத் தேர்ந்தெடுக்கவும்
Another type is based on this one, so it cannot be removed|மற்றொரு வகை இதை அடிப்படையாகக் கொண்டுள்ளதால் இதை நீக்க முடியாது
Nobody on this project has the role for this step yet:|இந்தப் படிக்கான பங்கில் இந்தத் திட்டத்தில் இன்னும் யாரும் இல்லை:
This list shows only the project's team members with that role, not all users.|இந்தப் பட்டியலில் அந்தப் பங்கு உள்ள திட்டக் குழு உறுப்பினர்கள் மட்டுமே தெரிவர்; எல்லா பயனர்களும் அல்ல.
Open Team on this page and enter the person's name.|இந்தப் பக்கத்தில் குழுவைத் திறந்து நபரின் பெயரை உள்ளிடவும்.
Choose the role of this step, then press Add to team.|இந்தப் படியின் பங்கைத் தேர்ந்தெடுத்து குழுவில் சேர் என்பதை அழுத்தவும்.
Come back here: the person appears in this list.|இங்கே திரும்பி வாருங்கள்: அந்த நபர் இந்தப் பட்டியலில் தோன்றுவார்.
Add a team member as|குழு உறுப்பினராகச் சேர்:
Ask the project manager to add a team member with this role.|இந்தப் பங்கில் குழு உறுப்பினரைச் சேர்க்கும்படி திட்ட மேலாளரிடம் கேளுங்கள்.
Organization|நிறுவனம்
＋ New organization|＋ புதிய நிறுவனம்
Name of the new organization|புதிய நிறுவனத்தின் பெயர்
Name the organization|நிறுவனத்திற்குப் பெயரிடவும்
Organization not found|நிறுவனம் கிடைக்கவில்லை
Demo organization|டெமோ நிறுவனம்
Open in project →|திட்டத்தில் திற →
Open in|இதில் திற
Property record|சொத்துப் பதிவு
My projects|எனது திட்டங்கள்
Start date|தொடக்க தேதி
Enter a real start date|சரியான தொடக்க தேதியை உள்ளிடவும்
Enter the due date as well as the start date|தொடக்க தேதியுடன் முடிவு தேதியையும் உள்ளிடவும்
The start date is after the due date|தொடக்க தேதி முடிவு தேதிக்குப் பிறகு உள்ளது
Organization administrator|நிறுவன நிர்வாகி
Platform administrator|தளம் நிர்வாகி
Only the platform administrator can add an organization|தள நிர்வாகி மட்டுமே நிறுவனத்தைச் சேர்க்க முடியும்
Skills and certificates|திறன்களும் சான்றிதழ்களும்
Skills, certificates and special features of the people on projects. A step can need some of them, and then only people who hold them can be assigned.|திட்டங்களில் உள்ளவர்களின் திறன்கள், சான்றிதழ்கள், சிறப்பு அம்சங்கள். ஒரு படிக்கு அவை தேவைப்படலாம்; அப்போது அவை உள்ளவர்களை மட்டுமே நியமிக்கலாம்.
What can be recorded|பதிவு செய்யக்கூடியவை
People|நபர்கள்
Nothing is defined yet.|இன்னும் எதுவும் வரையறுக்கப்படவில்லை.
Nothing recorded.|எதுவும் பதிவாகவில்லை.
It is in use|இது பயன்பாட்டில் உள்ளது
Kind|வகை
Recorded as|பதிவு முறை
It expires, so an expiry date is needed|இது காலாவதியாகும்; காலாவதி தேதி தேவை
Skill or certificate|திறன் அல்லது சான்றிதழ்
Choose|தேர்ந்தெடு
Valid from|செல்லுபடி தொடக்கம்
Valid until|செல்லுபடி முடிவு
Reference (certificate number, issuer)|குறிப்பு (சான்றிதழ் எண், வழங்கியவர்)
Expired|காலாவதியானது
skill|திறன்
certification|சான்றிதழ்
feature|சிறப்பு அம்சம்
flag|ஆம்/இல்லை
number|எண்
text|உரை
date|தேதி
choice|தேர்வு
expires|காலாவதியாகும்
from|முதல்
until|வரை
is not offered: missing|வழங்கப்படவில்லை: இல்லாதவை
Choose a skill or certificate that is defined|வரையறுக்கப்பட்ட திறன் அல்லது சான்றிதழைத் தேர்ந்தெடுக்கவும்
People hold this, so it cannot be removed|நபர்களிடம் இது உள்ளதால் நீக்க முடியாது
A project type or project needs this, so it cannot be removed|திட்ட வகை அல்லது திட்டத்திற்கு இது தேவைப்படுவதால் நீக்க முடியாது
Lowest level|குறைந்தபட்ச நிலை
Any level|எந்த நிலையும்
at least|குறைந்தது
must hold|வைத்திருக்க வேண்டியவை
Must hold|வைத்திருக்க வேண்டியவை
Met by|பூர்த்தி செய்பவை
Choices from lowest to highest, separated by commas|தேர்வுகள், குறைந்ததிலிருந்து உயர்ந்தது வரை, காற்புள்ளியால் பிரிக்கவும்
A skill can be asked only of a role of its step|படியின் பங்குகளுக்கு மட்டுமே திறன் கேட்கலாம்
Choose a lowest level that this skill has|இந்தத் திறனில் உள்ள குறைந்தபட்ச நிலையைத் தேர்ந்தெடுக்கவும்
List each skill once for a role|ஒரு பங்கிற்கு ஒவ்வொரு திறனையும் ஒரு முறை மட்டும் சேர்க்கவும்
A role can need five skills|ஒரு பங்கிற்கு ஐந்து திறன்கள் வரை கேட்கலாம்
This is in use, so how it is recorded cannot change|இது பயன்பாட்டில் உள்ளதால் பதிவு முறையை மாற்ற முடியாது
Choices in use cannot be removed or put in another order|பயன்பாட்டில் உள்ள தேர்வுகளை நீக்கவோ வரிசை மாற்றவோ முடியாது
Some people hold this without an expiry date|சிலர் காலாவதி தேதி இல்லாமல் இதை வைத்துள்ளனர்
A step relies on this, so it cannot be removed|ஒரு படி இதைச் சார்ந்துள்ளதால் நீக்க முடியாது
Someone else changed this project. Reload and try again.|வேறொருவர் இந்தத் திட்டத்தை மாற்றியுள்ளார். மீண்டும் ஏற்றி முயலவும்.
Editing this step|இந்தப் படியைத் திருத்துகிறீர்கள்
Editing this type|இந்த வகையைத் திருத்துகிறீர்கள்
New step|புதிய படி
Changes not saved yet|இன்னும் சேமிக்காத மாற்றங்கள்
Nothing is changed yet.|இன்னும் எதுவும் மாற்றப்படவில்லை.
No skills or certificates are defined yet, so none can be asked for here.|திறன்கள் அல்லது சான்றிதழ்கள் இன்னும் வரையறுக்கப்படாததால் இங்கு கேட்க முடியாது.
Define them on the Skills page|திறன்கள் பக்கத்தில் வரையறுக்கவும்
An administrator defines them.|நிர்வாகி அவற்றை வரையறுப்பார்.
When it runs|எப்போது நடக்கும்
One after another (sequential)|ஒன்றன் பின் ஒன்றாக (வரிசை)
At the same time as another step (parallel)|மற்றொரு படியுடன் ஒரே நேரத்தில் (இணை)
First, before all other steps|முதலில், மற்ற எல்லாப் படிகளுக்கும் முன்
First|முதலில்
After|இதற்குப் பிறகு
In parallel with|இதனுடன் ஒரே நேரத்தில்
Unnamed step|பெயரிடாத படி
Parallel|இணை
steps at the same time|படிகள் ஒரே நேரத்தில்
Choose when the step runs|படி எப்போது நடக்கும் என்பதைத் தேர்ந்தெடுக்கவும்
People and skills|நபர்களும் திறன்களும்
Who works on projects, what they can do, their certificates and their experience. Steps of a project can ask for these, and then only people who have them can be assigned.|திட்டங்களில் யார் பணிபுரிகிறார்கள், அவர்களின் திறன்கள், சான்றிதழ்கள், அனுபவம். ஒரு படி இவற்றைக் கேட்கலாம்; அப்போது அவை உள்ளவர்களை மட்டுமே நியமிக்கலாம்.
Skills|திறன்கள்
Certificates|சான்றிதழ்கள்
Experience|அனுபவம்
Special features|சிறப்பு அம்சங்கள்
Not valid yet|இன்னும் செல்லுபடியாகவில்லை
Ends soon|விரைவில் முடிகிறது
What|எது
Level|நிலை
Number|எண்
Account|கணக்கு
No account|கணக்கு இல்லை
Roles on projects|திட்டங்களில் பங்குகள்
Not on any project. Add them under Team on a project page.|எந்தத் திட்டத்திலும் இல்லை. திட்டப் பக்கத்தில் குழுவில் சேர்க்கவும்.
＋ Add|＋ சேர்
Renew|புதுப்பி
Renewing|புதுப்பித்தல்
Adding for|இவருக்குச் சேர்த்தல்
Nothing of this kind is in the catalogue yet.|இந்த வகையில் பட்டியலில் இன்னும் எதுவும் இல்லை.
Open the catalogue|பட்டியலைத் திற
Work done here (approved steps)|இங்கு செய்த பணி (ஒப்புதல் பெற்ற படிகள்)
Yes or no|ஆம் அல்லது இல்லை
A level from a list|பட்டியலிலிருந்து ஒரு நிலை
A number, such as years|ஆண்டுகள் போன்ற எண்
Text|உரை
A date|ஒரு தேதி
New in the catalogue|பட்டியலில் புதியது
Editing|திருத்துதல்
Catalogue|பட்டியல்
＋ Add to the catalogue|＋ பட்டியலில் சேர்
What can be recorded for a person, and asked of them for a step of a project.|ஒரு நபருக்குப் பதிவு செய்யக்கூடியவை, மற்றும் திட்டப் படிக்குக் கேட்கக்கூடியவை.
Add a starter list for property work|சொத்துப் பணிக்கான தொடக்கப் பட்டியலைச் சேர்
Used|பயன்பாடு
Accounts and passwords|கணக்குகளும் கடவுச்சொற்களும்
All people|எல்லா நபர்களும்
Search by name, role or skill|பெயர், பங்கு அல்லது திறன் மூலம் தேடவும்
Open work|நிலுவைப் பணி
Steps done here|இங்கு முடித்த படிகள்
Nobody found.|யாரும் இல்லை.
A person needs an account first. Add it under Administration.|முதலில் ஒரு கணக்கு தேவை. நிர்வாகத்தில் சேர்க்கவும்.
Name of another person|மற்றொரு நபரின் பெயர்
Choose skill, certification, experience or feature|திறன், சான்றிதழ், அனுபவம் அல்லது அம்சத்தைத் தேர்ந்தெடுக்கவும்
Define them under People and skills|நபர்களும் திறன்களும் பக்கத்தில் வரையறுக்கவும்
Platform|தளம்
Each organization has its own properties, projects, people and settings, and never sees those of another. You see who runs them, not their records.|ஒவ்வொரு நிறுவனத்திற்கும் அதன் சொந்தச் சொத்துகள், திட்டங்கள், நபர்கள், அமைப்புகள் உள்ளன; மற்றொன்றின் விவரங்களைப் பார்க்க முடியாது. யார் நடத்துகிறார்கள் என்பதை மட்டுமே நீங்கள் பார்க்கலாம்.
New organization|புதிய நிறுவனம்
Name of the organization|நிறுவனத்தின் பெயர்
Name of its administrator|அதன் நிர்வாகியின் பெயர்
First password|முதல் கடவுச்சொல்
At least 10 characters, with a capital letter, a small letter and a number. No email is sent: give the password to the person yourself.|குறைந்தது 10 எழுத்துகள், ஒரு பெரிய எழுத்து, ஒரு சிறிய எழுத்து, ஒரு எண். மின்னஞ்சல் அனுப்பப்படாது: கடவுச்சொல்லை நீங்களே கொடுங்கள்.
Organization added.|நிறுவனம் சேர்க்கப்பட்டது.
Switch off|நிறுத்து
Switch on|இயக்கு
Since|முதல்
Administrators|நிர்வாகிகள்
Renaming|பெயர் மாற்றம்
Rename|பெயர் மாற்று
Administrator of|நிர்வாகி
Administrator or password|நிர்வாகி அல்லது கடவுச்சொல்
For an administrator in the list above, the same email address sets a new password.|மேலுள்ள நிர்வாகிக்கு, அதே மின்னஞ்சல் முகவரி புதிய கடவுச்சொல்லை அமைக்கும்.
Everyone of this organization is signed out and cannot sign in. Nothing is deleted. Switch it off?|இந்த நிறுவனத்தின் அனைவரும் வெளியேற்றப்படுவர், உள்நுழைய முடியாது. எதுவும் நீக்கப்படாது. நிறுத்தவா?
Your organization is switched off. Ask the platform administrator.|உங்கள் நிறுவனம் நிறுத்தப்பட்டுள்ளது. தள நிர்வாகியிடம் கேளுங்கள்.
Properties in work|பணியில் உள்ள சொத்துகள்
By the steps of their projects|அவற்றின் திட்டப் படிகளின்படி
Overdue steps|தாமதமான படிகள்
Due date has passed|முடிவு தேதி கடந்தது
Delayed|தாமதம்
Reports made|உருவாக்கிய அறிக்கைகள்
All revisions|எல்லாத் திருத்தங்களும்
Including replaced ones|மாற்றப்பட்டவை உட்பட
Days to finalize|இறுதியாக்க நாட்கள்
Average, from first draft|சராசரி, முதல் வரைவிலிருந்து
In your projects|உங்கள் திட்டங்களில்
Ready to issue|வழங்கத் தயார்
Reports in work|பணியில் உள்ள அறிக்கைகள்
Draft to approved|வரைவு முதல் ஒப்புதல் வரை
Open service requests|திறந்த சேவைக் கோரிக்கைகள்
Completed service requests|முடிந்த சேவைக் கோரிக்கைகள்
Nothing open|திறந்த குறை இல்லை
Nothing has happened yet.|இன்னும் எதுவும் நடக்கவில்லை.
Steps by status|நிலை வாரியாகப் படிகள்
Properties by status|நிலை வாரியாகச் சொத்துகள்
Properties by stage|கட்ட வாரியாகச் சொத்துகள்
Open work by person|நபர் வாரியாகத் திறந்த பணி
Open steps|திறந்த படிகள்
Next due date|அடுத்த முடிவு தேதி
Every step is approved.|எல்லாப் படிகளும் ஒப்புதல் பெற்றன.
days late|நாட்கள் தாமதம்
Nothing is overdue.|தாமதம் எதுவும் இல்லை.
Due in the next 14 days|அடுத்த 14 நாட்களில் முடிவடைபவை
Nothing is due.|முடிவடைபவை எதுவும் இல்லை.
Now|இப்போது
No property is registered yet.|இன்னும் எந்தச் சொத்தும் பதிவாகவில்லை.
No project with steps that you may open yet.|நீங்கள் திறக்கக்கூடிய படிகள் உள்ள திட்டம் இன்னும் இல்லை.
Now being done|இப்போது நடப்பவை
This property is in no project. Add it to one on the project page.|இந்தச் சொத்து எந்தத் திட்டத்திலும் இல்லை. திட்டப் பக்கத்தில் சேர்க்கவும்.
Every step for this property is approved.|இந்தச் சொத்தின் எல்லாப் படிகளும் ஒப்புதல் பெற்றன.
The work is in a project that you are not on.|பணி நீங்கள் இல்லாத ஒரு திட்டத்தில் உள்ளது.
The status follows the steps of the projects. It does not indicate legal clearance.|நிலை திட்டப் படிகளைப் பின்பற்றுகிறது. இது சட்ட அனுமதியைக் குறிக்காது.
Activity log|செயல்பாட்டுப் பதிவு
Newest first|புதியவை முதலில்
Reports made, and how long the work takes. Steps are those of the projects you may open.|உருவாக்கிய அறிக்கைகளும் பணிக்கு எடுக்கும் நேரமும். நீங்கள் திறக்கக்கூடிய திட்டங்களின் படிகள் மட்டும்.
Begun|தொடங்கியது
Time taken by step|படி வாரியாக எடுத்த நேரம்
Average days|சராசரி நாட்கள்
From the first start of a step to its last approval.|படியின் முதல் தொடக்கத்திலிருந்து கடைசி ஒப்புதல் வரை.
Where it stands|தற்போதைய நிலை
documents|ஆவணங்கள்
From records entered in this portal only.|இந்தத் தளத்தில் உள்ளிட்ட பதிவுகளிலிருந்து மட்டும்.
Turnaround days give a new request its due date. Fees are recorded here but not yet charged.|முடிக்கும் நாட்கள் புதிய கோரிக்கைக்கு முடிவு தேதியைத் தரும். கட்டணம் பதிவு மட்டுமே; இன்னும் வசூலிக்கப்படவில்லை.
Project type it starts|இது தொடங்கும் திட்ட வகை
All requests|எல்லாக் கோரிக்கைகளும்
Waiting for a decision|முடிவுக்குக் காத்திருப்பவை
Start a project or decline|திட்டத்தைத் தொடங்கு அல்லது நிராகரி
My open work|என் திறந்த பணி
To do or to approve|செய்ய அல்லது ஒப்புதல் அளிக்க
Due within a week|ஒரு வாரத்திற்குள் முடிவடைபவை
Including today|இன்று உட்பட
To approve|ஒப்புதலுக்கு
Submitted by others|மற்றவர்கள் சமர்ப்பித்தவை
Accepted|ஏற்கப்பட்டது
Declined|நிராகரிக்கப்பட்டது
Decline|நிராகரி
Decline the request|கோரிக்கையை நிராகரி
Request declined.|கோரிக்கை நிராகரிக்கப்பட்டது.
Start project|திட்டத்தைத் தொடங்கு
For the request|கோரிக்கைக்காக
Its status will follow this project.|அதன் நிலை இந்தத் திட்டத்தைப் பின்பற்றும்.
A request becomes a project. From then on its status is that of the project.|கோரிக்கை ஒரு திட்டமாகிறது. அதன் பிறகு அதன் நிலை திட்டத்தின் நிலையே.
The open steps of your projects, by due date.|உங்கள் திட்டங்களின் திறந்த படிகள், முடிவு தேதி வாரியாக.
Everyone in my projects|என் திட்டங்களில் உள்ள அனைவரும்
This week|இந்த வாரம்
Later|பின்னர்
No due date|முடிவு தேதி இல்லை
No open step.|திறந்த படி இல்லை.
With the manager|மேலாளரிடம் உள்ளது
Choose a request that is still open|இன்னும் திறந்துள்ள கோரிக்கையைத் தேர்ந்தெடுக்கவும்
The project must include the property of the request|திட்டத்தில் கோரிக்கையின் சொத்து இருக்க வேண்டும்
This request is no longer open|இந்தக் கோரிக்கை இனி திறந்ததல்ல
Request not found|கோரிக்கை கிடைக்கவில்லை
Reminders|நினைவூட்டல்கள்
more|மேலும்
Waiting for your approval|உங்கள் ஒப்புதலுக்காகக் காத்திருக்கிறது
Returned to you|உங்களிடம் திருப்பி அனுப்பப்பட்டது
The person no longer holds what is needed|இந்த நபரிடம் தேவையான தகுதி இப்போது இல்லை
Due soon|விரைவில் முடிக்க வேண்டியது
Nobody is assigned|யாருக்கும் ஒதுக்கப்படவில்லை
No due date: the person has other work then|கடைசித் தேதி இல்லை: அந்த நாட்களில் இவருக்கு வேறு வேலை உள்ளது
Ready to start|தொடங்கத் தயார்
Assign sets a date or another person.|"ஒதுக்கு" மூலம் தேதியையோ வேறு நபரையோ தேர்வு செய்யலாம்.
Status report|நிலை அறிக்கை
Work done since|இதிலிருந்து முடிந்த வேலை
Written for|யாருக்காக
The client|வாடிக்கையாளர்
The team|குழு
No step was approved in this time.|இந்தக் காலத்தில் எந்தப் படியும் ஒப்புதல் பெறவில்லை.
Decisions needed|தேவையான முடிவுகள்
What is needed|என்ன தேவை
Waiting for approval|ஒப்புதலுக்காகக் காத்திருக்கிறது
Nothing is waiting for a decision.|முடிவுக்காக எதுவும் காத்திருக்கவில்லை.
Due dates are plans. The report shows what was recorded in LandIntel on the day it was printed.|கடைசித் தேதிகள் திட்டமிட்டவை. அச்சிட்ட நாளில் LandIntel-இல் பதிவானதை இந்த அறிக்கை காட்டுகிறது.
Working days|வேலை நாட்கள்
working days|வேலை நாட்கள்
0: no due date is set|0: கடைசித் தேதி அமைக்கப்படாது
set by the app|செயலி அமைத்தது
When a step can begin, its due date is set from its working days. Sundays and the days below are skipped. Dates already set do not move.|ஒரு படி தொடங்கக்கூடியதானவுடன், அதன் வேலை நாட்களிலிருந்து கடைசித் தேதி அமைக்கப்படும். ஞாயிற்றுக்கிழமைகளும் கீழுள்ள நாட்களும் கணக்கில் வராது. ஏற்கெனவே அமைத்த தேதிகள் மாறாது.
every year|ஒவ்வோர் ஆண்டும்
Republic Day|குடியரசு தினம்
Independence Day|சுதந்திர தினம்
Gandhi Jayanti|காந்தி ஜெயந்தி
Day|நாள்
Name of the holiday|விடுமுறையின் பெயர்
Add holiday|விடுமுறையைச் சேர்
Name the holiday|விடுமுறையின் பெயரை எழுதுங்கள்
This day is off already|இந்த நாள் ஏற்கெனவே விடுமுறை
Holiday not found|விடுமுறை கிடைக்கவில்லை
Enter the working days from 0 to 250|வேலை நாட்களை 0 முதல் 250 வரை உள்ளிடுங்கள்
Waiting for this person to start it:|இவர் தொடங்குவதற்காகக் காத்திருக்கிறது:
Waiting for this person to submit it:|இவர் சமர்ப்பிப்பதற்காகக் காத்திருக்கிறது:
Phone|தொலைபேசி
Firm or office|நிறுவனம் அல்லது அலுவலகம்
Can be added to projects|திட்டங்களில் சேர்க்கலாம்
Not active|செயலில் இல்லை
No contact details|தொடர்பு விவரங்கள் இல்லை
Works without an account: the project manager records their work.|கணக்கு இல்லாமல் பணிபுரிகிறார்: இவரது வேலையைத் திட்ட மேலாளர் பதிவு செய்கிறார்.
Someone without an account|கணக்கு இல்லாத ஒருவர்
＋ Someone without an account|＋ கணக்கு இல்லாத ஒருவர்
For an outside advocate or surveyor who will not sign in. People who sign in get an account under Administration.|உள்நுழையாத வெளி வழக்கறிஞர் அல்லது நில அளவையாளருக்கு. உள்நுழைபவர்களுக்கு நிர்வாகம் பகுதியில் கணக்கு உருவாக்கப்படும்.
for|இவருக்காக
has no account. You record their work; another manager approves it.|என்பவருக்குக் கணக்கு இல்லை. அவரது வேலையை நீங்கள் பதிவு செய்கிறீர்கள்; வேறொரு மேலாளர் ஒப்புதல் அளிப்பார்.
The project manager needs an account|திட்ட மேலாளருக்குக் கணக்கு தேவை
Choose a person from the list|பட்டியலிலிருந்து ஒருவரைத் தேர்ந்தெடுங்கள்
Enter a phone number of digits|எண்களால் ஆன தொலைபேசி எண்ணை உள்ளிடுங்கள்
Person not found|நபர் கிடைக்கவில்லை
Waiting outside|அலுவலகத்தில் காத்திருக்கிறது
Waiting for an outside office|வெளி அலுவலகத்திற்காகக் காத்திருக்கிறது
Waiting for the office|அலுவலகத்திற்காகக் காத்திருக்கிறது
The office is late|அலுவலகம் தாமதிக்கிறது
File with an office|அலுவலகத்தில் சமர்ப்பி
Back from the office|அலுவலகத்திலிருந்து திரும்பியது
Filed with an office|அலுவலகத்தில் சமர்ப்பிக்கப்பட்டது
For example: Taluk office, Tambaram|எ.கா.: வட்டாட்சியர் அலுவலகம், தாம்பரம்
Application or reference number|விண்ணப்ப அல்லது குறிப்பு எண்
Filed on|சமர்ப்பித்த நாள்
Answer expected by|பதில் எதிர்பார்க்கப்படும் நாள்
While the office has it, the step is not late on the person, and they are free for other work.|அலுவலகத்தில் இருக்கும்வரை இந்தப் படி அந்த நபரின் தாமதமாகக் கருதப்படாது; அவர் வேறு வேலைக்குக் கிடைப்பார்.
With|இங்கு உள்ளது:
Checklist|சரிபார்ப்புப் பட்டியல்
optional|விருப்பத்தேர்வு
＋ Add an item|＋ ஒரு உருப்படியைச் சேர்
The person ticks these when submitting. A required item must be ticked.|சமர்ப்பிக்கும்போது இவற்றைக் குறிக்க வேண்டும். கட்டாயமானவை குறிக்கப்பட வேண்டும்.
Name the office|அலுவலகத்தின் பெயரை எழுதுங்கள்
Enter the date it was filed; it cannot be in the future|சமர்ப்பித்த தேதியை உள்ளிடுங்கள்; அது எதிர்காலத்தில் இருக்கக்கூடாது
The expected date is before the filing date|எதிர்பார்க்கும் தேதி சமர்ப்பித்த தேதிக்கு முன் உள்ளது
Tick every required item of the checklist first|முதலில் பட்டியலில் உள்ள கட்டாய உருப்படிகள் அனைத்தையும் குறியுங்கள்
Choose items of the checklist|பட்டியலிலிருந்து உருப்படிகளைத் தேர்ந்தெடுங்கள்
A checklist can have 15 items|ஒரு பட்டியலில் 15 உருப்படிகள் இருக்கலாம்
Write each checklist item|ஒவ்வொரு உருப்படியையும் எழுதுங்கள்
List each checklist item once|ஒவ்வொரு உருப்படியையும் ஒருமுறை மட்டும் எழுதுங்கள்
Choose who approves this step|இந்தப் படிக்கு யார் ஒப்புதல் அளிப்பார் எனத் தேர்ந்தெடுங்கள்
Sale deed and the parent documents for 30 years|விற்பனை ஆவணமும் 30 ஆண்டுகளுக்கான மூல ஆவணங்களும்
Encumbrance certificate for 30 years|30 ஆண்டுகளுக்கான வில்லங்கச் சான்றிதழ்
Patta, chitta and adangal extracts|பட்டா, சிட்டா, அடங்கல் நகல்கள்
Identity proof of the owner|உரிமையாளரின் அடையாளச் சான்று
Latest property tax receipt|சமீபத்திய சொத்து வரி ரசீது
Approved plan or layout approval|அங்கீகரிக்கப்பட்ட வரைபடம் அல்லது மனைப்பிரிவு அனுமதி
Every encumbrance entry matches the title chain|ஒவ்வொரு வில்லங்கப் பதிவும் உரிமைச் சங்கிலியுடன் பொருந்துகிறது
No case found against the property or the owner|சொத்தின் மீதோ உரிமையாளர் மீதோ வழக்கு எதுவும் இல்லை
Power of attorney and its registration checked|பொது அதிகாரப் பத்திரமும் அதன் பதிவும் சரிபார்க்கப்பட்டன
Application signed by the owner|உரிமையாளர் கையொப்பமிட்ட விண்ணப்பம்
Copies of the sale deed and the encumbrance certificate attached|விற்பனை ஆவணம், வில்லங்கச் சான்றிதழ் நகல்கள் இணைக்கப்பட்டன
Fee paid and receipt number noted|கட்டணம் செலுத்தி ரசீது எண் குறிக்கப்பட்டது
Memorandum of deposit of title deeds registered|உரிமைப் பத்திர வைப்புக் குறிப்பாணை பதிவு செய்யப்பட்டது
Charge shown in the encumbrance certificate|வில்லங்கச் சான்றிதழில் அடமானம் காட்டப்பட்டுள்ளது
missing|இல்லாதவை
holds what the steps need|படிகளுக்குத் தேவையானவை உள்ளன
A person who misses something can join the team, but is offered only the steps whose needs they hold.|ஏதேனும் இல்லாதவரும் குழுவில் சேரலாம்; ஆனால் தேவையானவை உள்ள படிகள் மட்டுமே அவருக்கு வழங்கப்படும்.
Nobody of the organization is listed yet. Add people under People and skills.|நிறுவனத்தில் இன்னும் யாரும் பட்டியலில் இல்லை. "மக்களும் திறன்களும்" பகுதியில் சேர்க்கவும்.
Would sign in (this preview has no accounts)|உள்நுழைவார் (இந்த முன்னோட்டத்தில் கணக்குகள் இல்லை)
＋ Add a person|＋ ஒருவரைச் சேர்
Read entries into records|பதிவுகளாக உள்ளீடுகளைப் படி
Read the entries|உள்ளீடுகளைப் படி
The entries of an Encumbrance Certificate downloaded from TNREGINET can be read here. Nothing is recorded until you accept an entry.|TNREGINET-இலிருந்து பதிவிறக்கிய வில்லங்கச் சான்றிதழின் உள்ளீடுகளை இங்கே படிக்கலாம். நீங்கள் ஏற்கும் வரை எதுவும் பதிவாகாது.
Read by software. Open the certificate next to this and check each entry. What you accept is recorded as pending verification; a second person verifies it.|மென்பொருள் படித்தது. சான்றிதழைப் பக்கத்தில் திறந்து ஒவ்வொரு உள்ளீட்டையும் சரிபாருங்கள். நீங்கள் ஏற்பது "சரிபார்ப்புக்குக் காத்திருக்கிறது" எனப் பதிவாகும்; வேறொருவர் சரிபார்ப்பார்.
Open the certificate|சான்றிதழைத் திற
Title entry|உரிமைப் பதிவு
Encumbrance record|வில்லங்கப் பதிவு
Not kept as a record|பதிவாக வைக்கப்படாது
Already recorded as|ஏற்கெனவே பதிவானது:
Check and accept|சரிபார்த்து ஏற்கவும்
Accept as a record|பதிவாக ஏற்கவும்
Your corrections are kept with what was read.|உங்கள் திருத்தங்கள் படித்தவற்றுடன் சேர்த்து வைக்கப்படும்.
Check each value against the certificate before accepting.|ஏற்கும் முன் ஒவ்வொரு மதிப்பையும் சான்றிதழுடன் ஒப்பிடுங்கள்.
Every entry has been decided.|எல்லா உள்ளீடுகளும் முடிவு செய்யப்பட்டன.
Read again|மீண்டும் படி
Recorded. It waits for a second person to verify it.|பதிவானது. வேறொருவர் சரிபார்க்கக் காத்திருக்கிறது.
Rejected.|நிராகரிக்கப்பட்டது.
From (separate names with ;)|இருந்து (பெயர்களை ; கொண்டு பிரிக்கவும்)
To (separate names with ;)|இவருக்கு (பெயர்களை ; கொண்டு பிரிக்கவும்)
From|இருந்து
To|இவருக்கு
Extent (sq.ft)|பரப்பு (ச.அடி)
Read|படித்தது
This document has not been read yet|இந்த ஆவணம் இன்னும் படிக்கப்படவில்லை
This entry has already been decided|இந்த உள்ளீடு ஏற்கெனவே முடிவு செய்யப்பட்டது
This entry is not kept as a record; reject it|இந்த உள்ளீடு பதிவாக வைக்கப்படாது; நிராகரிக்கவும்
Entry not found|உள்ளீடு கிடைக்கவில்லை
Entry accepted|உள்ளீடு ஏற்கப்பட்டது
Entry rejected|உள்ளீடு நிராகரிக்கப்பட்டது
PDF, JPG or PNG up to 10 MB. An Encumbrance Certificate PDF from TNREGINET (category Encumbrance) can be read into records; other files are not read yet.|PDF, JPG அல்லது PNG, 10 MB வரை. TNREGINET வில்லங்கச் சான்றிதழ் PDF-ஐ ("வில்லங்கம்" வகை) பதிவுகளாகப் படிக்கலாம்; மற்ற கோப்புகள் இன்னும் படிக்கப்படுவதில்லை.
This file is not an Encumbrance Certificate from TNREGINET. A report or a copy made from one cannot be read here.|இந்தக் கோப்பு TNREGINET வில்லங்கச் சான்றிதழ் அல்ல. அதிலிருந்து தயாரித்த அறிக்கையையோ நகலையோ இங்கே படிக்க முடியாது.
People, roles and skills|மக்கள், பணிப்பங்குகள், திறன்கள்
Accounts and settings|கணக்குகளும் அமைப்புகளும்
Not in any project|எந்தத் திட்டத்திலும் இல்லை
Every property should belong to a project. Open a project and add these under Properties, or choose them when you create a new project.|ஒவ்வொரு சொத்தும் ஒரு திட்டத்தில் இருக்க வேண்டும். ஒரு திட்டத்தைத் திறந்து "சொத்துகள்" பகுதியில் இவற்றைச் சேர்க்கவும், அல்லது புதிய திட்டம் உருவாக்கும்போது தேர்ந்தெடுக்கவும்.
Every property belongs to a project. Create a project first; you register its properties inside it, or choose these when you create it.|ஒவ்வொரு சொத்தும் ஒரு திட்டத்தைச் சேர்ந்தது. முதலில் ஒரு திட்டத்தை உருவாக்குங்கள்; அதன் சொத்துகளை அதற்குள்ளேயே பதிவு செய்யுங்கள், அல்லது உருவாக்கும்போது இவற்றைத் தேர்ந்தெடுங்கள்.
No project yet. Start with a project: choose its type and manager, then register or choose its properties.|இன்னும் திட்டம் இல்லை. ஒரு திட்டத்துடன் தொடங்குங்கள்: அதன் வகையையும் மேலாளரையும் தேர்ந்தெடுத்து, அதன் சொத்துகளைப் பதிவு செய்யுங்கள் அல்லது தேர்ந்தெடுங்கள்.
The form below is filled from the latest sale in the certificate. If that is not your property, choose your entry here; the form changes with it.|கீழுள்ள படிவம் சான்றிதழில் உள்ள கடைசி விற்பனையிலிருந்து நிரப்பப்பட்டது. அது உங்கள் சொத்து இல்லையெனில், இங்கே உங்கள் உள்ளீட்டைத் தேர்ந்தெடுங்கள்; படிவம் அதற்கேற்ப மாறும்.
Sub-division|உட்பிரிவு
Building|கட்டடம்
Door number|கதவு எண்
Location (latitude, longitude)|இருப்பிடம் (அட்சரேகை, தீர்க்கரேகை)
Use my location|என் இருப்பிடத்தைப் பயன்படுத்து
Or in Google Maps right-click the place, click the numbers to copy them, and paste them here.|அல்லது Google Maps-இல் இடத்தை வலது-சொடுக்கி, காட்டப்படும் எண்களைச் சொடுக்கி நகலெடுத்து இங்கே ஒட்டவும்.
This device cannot give its location.|இந்தச் சாதனம் இருப்பிடத்தைத் தர இயலாது.
Finding your location…|உங்கள் இருப்பிடம் கண்டறியப்படுகிறது…
Location on the map|வரைபடத்தில் இருப்பிடம்
Open in Google Maps|Google Maps-இல் திற
Set the location|இருப்பிடத்தை அமை
Set by a person; the survey boundary itself is not drawn.|ஒருவர் அமைத்தது; புல எல்லை வரையப்படவில்லை.
No location is set for this property yet. Set it with Edit property: stand on the site and use your location, or copy the point from Google Maps (right-click the place, then click the numbers shown).|இந்தச் சொத்துக்கு இன்னும் இருப்பிடம் அமைக்கப்படவில்லை. "சொத்தைத் திருத்து" மூலம் அமையுங்கள்: இடத்தில் நின்று உங்கள் இருப்பிடத்தைப் பயன்படுத்துங்கள், அல்லது Google Maps-இலிருந்து புள்ளியை நகலெடுங்கள்.
Enter the location as latitude, longitude, for example 12.916500, 80.092100|இருப்பிடத்தை அட்சரேகை, தீர்க்கரேகை என உள்ளிடுங்கள், எ.கா. 12.916500, 80.092100
This property|இந்தச் சொத்து
Possibly related|தொடர்புடையதாக இருக்கலாம்
The entries name this property's plot, flat or sub-division.|இந்த உள்ளீடுகள் இந்தச் சொத்தின் மனை, குடியிருப்பு அல்லது உட்பிரிவைக் குறிப்பிடுகின்றன.
Same survey number, but the entry does not name a plot or flat. Check whether it covers this property.|அதே புல எண், ஆனால் மனையோ குடியிருப்போ குறிப்பிடப்படவில்லை. இந்தச் சொத்தை உள்ளடக்குகிறதா எனச் சரிபாருங்கள்.
They name another plot, flat or sub-division, so they are not proposed for this property.|இவை வேறு மனை, குடியிருப்பு அல்லது உட்பிரிவைக் குறிப்பிடுவதால் இந்தச் சொத்துக்குப் பரிந்துரைக்கப்படவில்லை.
Accept all for this property|இந்தச் சொத்துக்கானவை அனைத்தையும் ஏற்கவும்
Accept these entries as read? Check them against the certificate first. Each becomes a record pending verification.|படித்தபடியே இவற்றை ஏற்கவா? முதலில் சான்றிதழுடன் ஒப்பிடுங்கள். ஒவ்வொன்றும் சரிபார்ப்புக்குக் காத்திருக்கும் பதிவாகும்.
Every entry about this property has been decided.|இந்தச் சொத்து பற்றிய எல்லா உள்ளீடுகளும் முடிவு செய்யப்பட்டன.
Use the PDF downloaded from TNREGINET. It fills this form, and is kept with the property when you save it; its entries are then shown for review.|TNREGINET-இலிருந்து பதிவிறக்கிய PDF-ஐப் பயன்படுத்துங்கள். அது இந்தப் படிவத்தை நிரப்பும்; சேமிக்கும்போது சொத்துடன் வைக்கப்படும்; அதன் உள்ளீடுகள் பின்னர் சரிபார்ப்புக்குக் காட்டப்படும்.
Patta register|பட்டா பதிவேடு
Entered by your team from the government page or a copy. Nothing is fetched from the government site.|அரசு பக்கத்திலிருந்தோ நகலிலிருந்தோ உங்கள் குழு உள்ளிட்டது. அரசு தளத்திலிருந்து எதுவும் தானாகப் பெறப்படுவதில்லை.
No Patta has been recorded for this property.|இந்தச் சொத்துக்கு பட்டா எதுவும் பதிவு செய்யப்படவில்லை.
Save Patta|பட்டாவைச் சேமி
Patta recorded. It waits for a second person to verify it.|பட்டா பதிவானது. வேறொருவர் சரிபார்க்கக் காத்திருக்கிறது.
TN Patta page|தமிழ்நாடு பட்டா பக்கம்
Scanned copy|வருடிய நகல்
Manual entry|கைமுறை உள்ளீடு
↓ Passport (print)|↓ கடவுச்சீட்டு (அச்சு)
Points for an advocate|வழக்கறிஞர் கவனிக்க வேண்டியவை
From the title chain and the registers of this property. They are prompts for a person, not conclusions.|இந்தச் சொத்தின் உரிமைச் சங்கிலி, பதிவேடுகளிலிருந்து. இவை ஒருவர் பார்க்க வேண்டிய குறிப்புகள்; முடிவுகள் அல்ல.
Nothing is recorded yet, so nothing can be checked. Start with Ownership & Title and the Encumbrance register, or read an EC on the Documents tab.|இன்னும் எதுவும் பதிவாகவில்லை; எனவே சரிபார்க்க எதுவும் இல்லை. உரிமை, வில்லங்கப் பதிவேட்டிலிருந்து தொடங்குங்கள், அல்லது ஆவணங்கள் பகுதியில் வில்லங்கச் சான்றிதழைப் படியுங்கள்.
Ready for a transaction?|பரிவர்த்தனைக்குத் தயாரா?
Open Risk Analysis|இடர் பகுப்பாய்வைத் திற
Waiting for verification|சரிபார்ப்புக்காகக் காத்திருக்கிறது
No record is waiting for a second person.|இரண்டாம் நபருக்காக எந்தப் பதிவும் காத்திருக்கவில்லை.
Legal work and reports|சட்டப் பணியும் அறிக்கைகளும்
No legal step is open and no report is written for this property.|இந்தச் சொத்துக்கு சட்டப் படி எதுவும் திறந்திருக்கவில்லை; அறிக்கையும் எழுதப்படவில்லை.
Write a report|அறிக்கை எழுது
How the main pieces of work are done in LandIntel.|LandIntel-இல் முக்கியப் பணிகள் எப்படிச் செய்யப்படுகின்றன.
Set up the office|அலுவலகத்தை அமைத்தல்
An administrator adds an account for each person who signs in (Administration, Accounts and settings), and people who do not sign in, skills and certificates (People, roles and skills).|உள்நுழையும் ஒவ்வொருவருக்கும் நிர்வாகி கணக்கு சேர்க்கிறார் (நிர்வாகம், கணக்குகளும் அமைப்புகளும்); உள்நுழையாதவர்கள், திறன்கள், சான்றிதழ்களை "மக்கள், பணிப்பங்குகள், திறன்கள்" பகுதியில் சேர்க்கிறார்.
Start a project|திட்டத்தைத் தொடங்குதல்
Projects, New project: choose the type and the manager. Register the properties inside the project; an EC from TNREGINET fills the form.|திட்டங்கள், புதிய திட்டம்: வகையையும் மேலாளரையும் தேர்ந்தெடுங்கள். சொத்துகளைத் திட்டத்திற்குள் பதிவு செய்யுங்கள்; TNREGINET வில்லங்கச் சான்றிதழ் படிவத்தை நிரப்பும்.
Build the team|குழுவை அமைத்தல்
On the project page choose a role, then a person. The list shows who holds what the steps of that role need.|திட்டப் பக்கத்தில் பணிப்பங்கையும் பின்னர் நபரையும் தேர்ந்தெடுங்கள். அந்தப் பங்கின் படிகளுக்குத் தேவையானவை யாரிடம் உள்ளன எனப் பட்டியல் காட்டும்.
Give out the work|வேலையைப் பகிர்தல்
Add a step by choosing its task. Assign each step to a team member. Due dates come from the working days of the step. A person is never booked on two unrelated jobs on the same days.|ஒரு படியை அதன் பணியைத் தேர்ந்தெடுத்துச் சேருங்கள். ஒவ்வொரு படியையும் குழு உறுப்பினருக்கு ஒதுக்குங்கள். கடைசித் தேதி படியின் வேலை நாட்களிலிருந்து வரும். ஒருவர் ஒரே நாட்களில் தொடர்பில்லாத இரண்டு வேலைகளில் இருக்க மாட்டார்.
Do the work|வேலையைச் செய்தல்
The assigned person presses Start, ticks the checklist and presses Submit. Work filed with an office waits under File with an office. The manager approves or returns it.|ஒதுக்கப்பட்டவர் "தொடங்கு" அழுத்தி, பட்டியலைக் குறித்து, "சமர்ப்பி" அழுத்துகிறார். அலுவலகத்தில் சமர்ப்பித்த வேலை அங்கே காத்திருக்கும். மேலாளர் ஒப்புதல் அளிப்பார் அல்லது திருப்பி அனுப்புவார்.
Keep the records|பதிவுகளை வைத்திருத்தல்
On a property: upload documents, read an EC into records, record ownership transfers, encumbrances, court cases, approvals, Patta, valuation and survey. A second person verifies each record.|ஒரு சொத்தில்: ஆவணங்களைப் பதிவேற்றுங்கள், வில்லங்கச் சான்றிதழைப் பதிவுகளாகப் படியுங்கள், உரிமை மாற்றம், வில்லங்கம், வழக்கு, அனுமதி, பட்டா, மதிப்பீடு, அளவை ஆகியவற்றைப் பதிவு செய்யுங்கள். ஒவ்வொரு பதிவையும் இரண்டாம் நபர் சரிபார்க்கிறார்.
Write a report from the records, send it to a reviewer, finalize it. Print the status report of a project for the client.|பதிவுகளிலிருந்து அறிக்கை எழுதி, மதிப்பாய்வாளருக்கு அனுப்பி, இறுதி செய்யுங்கள். வாடிக்கையாளருக்குத் திட்டத்தின் நிலை அறிக்கையை அச்சிடுங்கள்.
Nobody types a status: it follows from the steps. Records are never deleted: a mistake is withdrawn and entered again.|நிலையை யாரும் தட்டச்சு செய்வதில்லை: அது படிகளிலிருந்து வரும். பதிவுகள் அழிக்கப்படுவதில்லை: தவறு திரும்பப் பெறப்பட்டு மீண்டும் உள்ளிடப்படும்.
↓ Export|↓ ஏற்றுமதி
On record|பதிவில் உள்ளவை
Segments|பிரிவுகள்
Kinds of organization|நிறுவன வகைகள்
Inactive|செயலில் இல்லை
Developer|மேம்பாட்டாளர்
Choose what kind of organization it is|நிறுவனத்தின் வகையைத் தேர்ந்தெடுங்கள்
Choose a status|நிலையைத் தேர்ந்தெடுங்கள்
Returned because|திருப்பி அனுப்பிய காரணம்
On hold because|நிறுத்தி வைத்த காரணம்
Open property record|சொத்துப் பதிவைத் திற
Create report|அறிக்கை உருவாக்கு
Every step is approved. Under Property records below, open a property's record to see all its sections, or create its report.|எல்லாப் படிகளும் ஒப்புதல் பெற்றன. சொத்துகள் பகுதியில், ஒரு சொத்தின் பதிவைத் திறந்து அதன் எல்லாப் பிரிவுகளையும் பாருங்கள், அல்லது அதன் அறிக்கையை உருவாக்குங்கள்.
Back to the property|சொத்துக்குத் திரும்பு
A deed is drafted for one property. Choose the property above, or open it from its project and press Draft a document.|ஒரு பத்திரம் ஒரு சொத்துக்காக வரையப்படுகிறது. மேலே சொத்தைத் தேர்ந்தெடுங்கள், அல்லது அதன் திட்டத்திலிருந்து திறந்து ஆவணம் வரை என்பதை அழுத்துங்கள்.
Property records|சொத்துப் பதிவுகள்
Each property has its own record: ownership and title, documents, patta, encumbrance, legal review, valuation, survey, risk and the passport.|ஒவ்வொரு சொத்துக்கும் அதன் சொந்தப் பதிவு உண்டு: உரிமை மற்றும் உரிமை மூலம், ஆவணங்கள், பட்டா, வில்லங்கம், சட்ட ஆய்வு, மதிப்பீடு, நில அளவை, இடர் மற்றும் கடவுச்சீட்டு.
This project has no property yet, so there is no property record to open. Register the property here, or add an existing one under Properties.|இந்தத் திட்டத்தில் இன்னும் சொத்து இல்லை, அதனால் திறக்கச் சொத்துப் பதிவு இல்லை. சொத்தை இங்கே பதிவு செய்யுங்கள், அல்லது சொத்துகள் பகுதியில் ஏற்கனவே உள்ள ஒன்றைச் சேருங்கள்.
The chain starts with a deed more than 30 years old; earlier documents are not usually asked for|பதிவுச் சங்கிலி 30 ஆண்டுகளுக்கு மேல் பழைய பத்திரத்தில் தொடங்குகிறது; அதற்கு முந்தைய ஆவணங்கள் வழக்கமாகக் கேட்கப்படுவதில்லை
Choose a task|ஒரு பணியைத் தேர்ந்தெடுக்கவும்
Tasks are kept by an administrator under People, roles and skills.|பணிகளை நிர்வாகி «நபர்கள், பொறுப்புகள் மற்றும் திறன்கள்» பகுதியில் பராமரிக்கிறார்.
Role name|பொறுப்பின் பெயர்
What this role does|இந்தப் பொறுப்பு செய்வது
Whoever holds this role must have|இந்தப் பொறுப்பில் இருப்பவரிடம் இருக்க வேண்டியவை
＋ Add a skill or certificate|＋ திறன் அல்லது சான்றிதழ் சேர்
No skills or certificates are defined yet. Add them under Skills and certificates first.|திறன்களோ சான்றிதழ்களோ இன்னும் வரையறுக்கப்படவில்லை. முதலில் «திறன்கள் மற்றும் சான்றிதழ்கள்» பகுதியில் சேருங்கள்.
Every step made for this role from now on asks for these, and only people who hold them can be assigned.|இனி இந்தப் பொறுப்புக்காக உருவாக்கப்படும் ஒவ்வொரு படியும் இவற்றைக் கேட்கும்; இவை உள்ளவர்களுக்கு மட்டுமே ஒதுக்க முடியும்.
Save role|பொறுப்பைச் சேமி
Roles|பொறுப்புகள்
＋ Add a role|＋ பொறுப்பு சேர்
The roles a person can hold on a project. Say what each role must hold; steps for that role then ask for it.|ஒரு திட்டத்தில் ஒருவர் வகிக்கக்கூடிய பொறுப்புகள். ஒவ்வொரு பொறுப்புக்கும் தேவையானதைக் குறிப்பிடுங்கள்; அந்தப் பொறுப்புக்கான படிகள் அதைக் கேட்கும்.
New role|புதிய பொறுப்பு
Your own|உங்களுடையது
People in this role|இந்தப் பொறுப்பில் உள்ளவர்கள்
nothing in particular|குறிப்பாக எதுவும் இல்லை
Task name|பணியின் பெயர்
Save task|பணியைச் சேமி
＋ Add a task|＋ பணி சேர்
A step of a workflow is chosen from these tasks. Each says who can do it, how many working days it takes and what must be ticked.|பணிப்பாய்வின் ஒரு படி இந்தப் பணிகளிலிருந்து தேர்ந்தெடுக்கப்படுகிறது. யார் செய்யலாம், எத்தனை வேலை நாட்கள், எவற்றைக் குறியிட வேண்டும் என்பதை ஒவ்வொன்றும் சொல்கிறது.
records a value|மதிப்பைப் பதிவு செய்கிறது
Name the role|பொறுப்புக்குப் பெயரிடுங்கள்
That role is already in the list|அந்தப் பொறுப்பு ஏற்கனவே பட்டியலில் உள்ளது
The project manager is chosen by an administrator; ask skills of the other roles|திட்ட மேலாளரை நிர்வாகி தேர்ந்தெடுக்கிறார்; மற்ற பொறுப்புகளுக்குத் திறன்களைக் கேளுங்கள்
A pre-defined role cannot be removed|முன்வரையறுத்த பொறுப்பை நீக்க முடியாது
Role not found|பொறுப்பு கிடைக்கவில்லை
This role is in use, so it cannot be removed|இந்தப் பொறுப்பு பயன்பாட்டில் உள்ளதால் நீக்க முடியாது
A pre-defined task cannot be changed. Add a task of your own|முன்வரையறுத்த பணியை மாற்ற முடியாது. உங்களுடைய பணியைச் சேருங்கள்
Task not found|பணி கிடைக்கவில்லை
Name the task|பணிக்குப் பெயரிடுங்கள்
That task is already in the list|அந்தப் பணி ஏற்கனவே பட்டியலில் உள்ளது
A pre-defined task cannot be removed|முன்வரையறுத்த பணியை நீக்க முடியாது
A role or a task needs this, so it cannot be removed|ஒரு பொறுப்புக்கோ பணிக்கோ இது தேவை, அதனால் நீக்க முடியாது
Define roles and tasks|பொறுப்புகளையும் பணிகளையும் வரையறுக்கவும்
People, roles and skills: add the roles of your office and say which skills or certificates each role must hold. Under Tasks, add the tasks a workflow step is chosen from.|நபர்கள், பொறுப்புகள் மற்றும் திறன்கள்: உங்கள் அலுவலகத்தின் பொறுப்புகளைச் சேர்த்து, ஒவ்வொரு பொறுப்புக்கும் தேவையான திறன்கள் அல்லது சான்றிதழ்களைக் குறிப்பிடுங்கள். பணிகள் பகுதியில், பணிப்பாய்வுப் படி தேர்ந்தெடுக்கப்படும் பணிகளைச் சேருங்கள்.
asked of the role|பொறுப்புக்குத் தேவை
People in the deeds|பத்திரங்களில் உள்ளவர்கள்
Layout plan|மனைப் பிரிவு வரைபடம்
Who dealt with whom|யார் யாருடன் பரிவர்த்தனை செய்தனர்
Search a name|பெயரைத் தேடு
Search a name, in English or Tamil|ஆங்கிலத்திலோ தமிழிலோ பெயரைத் தேடுங்கள்
Also entries about other plots in the same certificates|அதே சான்றிதழ்களில் மற்ற மனைகள் பற்றிய பதிவுகளும்
No name matches.|எந்தப் பெயரும் பொருந்தவில்லை.
No names could be read for this property.|இந்தச் சொத்துக்குப் பெயர்கள் எதுவும் படிக்க முடியவில்லை.
Part in the deeds|பத்திரங்களில் பங்கு
Gave|கொடுத்தது
Years|ஆண்டுகள்
spellings|எழுத்துக்கூட்டல்கள்
Latest buyer|சமீபத்திய வாங்குபவர்
Received, not passed on|பெற்றார், கைமாற்றவில்லை
Passed it on|கைமாற்றினார்
Earlier owner or seller|முந்தைய உரிமையாளர் அல்லது விற்பவர்
Borrower|கடன் வாங்கியவர்
Other party|மற்ற தரப்பு
Got it from|யாரிடமிருந்து பெற்றார்
Passed it to|யாருக்குக் கைமாற்றினார்
Signed together with|சேர்ந்து கையெழுத்திட்டவர்கள்
Also written as|இப்படியும் எழுதப்பட்டுள்ளது
Always signed alone.|எப்போதும் தனியாகக் கையெழுத்திட்டார்.
Nobody in these records: this person appears only as a giver.|இந்தப் பதிவுகளில் யாரும் இல்லை: இவர் கொடுப்பவராக மட்டுமே வருகிறார்.
Nobody: this person appears only as a receiver.|யாரும் இல்லை: இவர் பெறுபவராக மட்டுமே வருகிறார்.
Read from|படிக்கப்பட்டது
, and the ownership register|, மற்றும் உரிமைப் பதிவேடு
Different spellings of one name are joined only when every word agrees; two names in one deed are never joined.|ஒரே பெயரின் வெவ்வேறு எழுத்துக்கூட்டல்கள் ஒவ்வொரு சொல்லும் ஒத்துப்போனால் மட்டுமே இணைக்கப்படும்; ஒரே பத்திரத்தில் உள்ள இரண்டு பெயர்கள் ஒருபோதும் இணைக்கப்படாது.
No certificate of this property has been read yet; only the ownership register is used.|இந்தச் சொத்தின் சான்றிதழ் எதுவும் இன்னும் படிக்கப்படவில்லை; உரிமைப் பதிவேடு மட்டுமே பயன்படுகிறது.
Open Documents|ஆவணங்களைத் திற
Each row is one registered document, oldest first. Those on the left gave; those on the right received. What each side is called depends on the document.|ஒவ்வொரு வரியும் ஒரு பதிவு ஆவணம், பழையது முதலில். இடப்புறம் உள்ளவர்கள் கொடுத்தனர்; வலப்புறம் உள்ளவர்கள் பெற்றனர்.
another plot|வேறு மனை
may be this property|இந்தச் சொத்தாக இருக்கலாம்
no number|எண் இல்லை
no date|தேதி இல்லை
Who signed together|சேர்ந்து கையெழுத்திட்டவர்கள்
People on the same side of the same document: often family members or co-owners. Check the deed to confirm the relationship.|ஒரே ஆவணத்தின் ஒரே பக்கத்தில் உள்ளவர்கள்: பெரும்பாலும் குடும்பத்தினர் அல்லது இணை உரிமையாளர்கள். உறவை உறுதிசெய்யப் பத்திரத்தைப் பாருங்கள்.
gave together|சேர்ந்து கொடுத்தனர்
received together|சேர்ந்து பெற்றனர்
deed|பத்திரம்
deeds|பத்திரங்கள்
Party|தரப்பு
Show more|மேலும் காட்டு
entries|பதிவுகள்
wide|அகலம்
deep|ஆழம்
size not stated|அளவு குறிப்பிடப்படவில்லை
S.No. not known|சர்வே எண் தெரியவில்லை
named only as a neighbour|அண்டை மனையாக மட்டுமே குறிப்பிடப்பட்டது
this property|இந்தச் சொத்து
Boundaries as its deeds state them|பத்திரங்கள் கூறும் எல்லைகள்
From the latest deed that states them|அவற்றைக் கூறும் சமீபத்திய பத்திரத்திலிருந்து
of its deeds state boundaries|பத்திரங்கள் எல்லைகளைக் கூறுகின்றன
Its deeds state no boundaries.|அதன் பத்திரங்கள் எல்லைகளைக் கூறவில்லை.
written in the short form; check the deed|சுருக்க வடிவில் எழுதப்பட்டுள்ளது; பத்திரத்தைப் பாருங்கள்
Its deeds differ on this side|இந்தப் பக்கத்தில் பத்திரங்கள் வேறுபடுகின்றன
The property drawn from the sizes in its deeds|பத்திரங்களில் உள்ள அளவுகளின்படி வரையப்பட்ட சொத்து
No certificate of this property has been read yet. Upload its Encumbrance Certificate under Documents: the layout is drawn from the boundaries printed in it (north, south, east, west).|இந்தச் சொத்தின் சான்றிதழ் எதுவும் இன்னும் படிக்கப்படவில்லை. ஆவணங்கள் பகுதியில் வில்லங்கச் சான்றிதழைப் பதிவேற்றுங்கள்: அதில் அச்சிடப்பட்ட எல்லைகளிலிருந்து (வடக்கு, தெற்கு, கிழக்கு, மேற்கு) வரைபடம் வரையப்படும்.
certificates|சான்றிதழ்கள்
descriptions with neighbours|அண்டை மனைகளுடன் கூடிய விவரங்கள்
Where each plot lies comes from the neighbours named in the deeds; its size from the lengths printed in them. A dashed outline means no deed gives the size and one was assumed from its row. This is a sketch from the records, not a survey: check it against the FMB sketch and the approved layout.|ஒவ்வொரு மனையின் இடம் பத்திரங்களில் குறிப்பிடப்பட்ட அண்டை மனைகளிலிருந்தும், அளவு அவற்றில் அச்சிடப்பட்ட நீளங்களிலிருந்தும் வருகிறது. புள்ளிக்கோடு என்றால் எந்தப் பத்திரமும் அளவைத் தரவில்லை. இது பதிவுகளிலிருந்து வரைந்த மாதிரி, நில அளவை அல்ல: FMB வரைபடத்துடனும் அங்கீகரிக்கப்பட்ட மனைப் பிரிவுடனும் ஒப்பிடுங்கள்.
The certificates name no neighbouring plots, so no layout can be drawn.|சான்றிதழ்கள் அண்டை மனைகளைக் குறிப்பிடவில்லை, அதனால் வரைபடம் வரைய முடியாது.
The deeds of this property do not name its neighbouring plots, so it is not placed in the layout below.|இந்தச் சொத்தின் பத்திரங்கள் அண்டை மனைகளைக் குறிப்பிடவில்லை, அதனால் கீழே உள்ள வரைபடத்தில் இடம்பெறவில்லை.
size assumed|அனுமானித்த அளவு
Block|தொகுதி
survey|சர்வே
plots|மனைகள்
this property is here|இந்தச் சொத்து இங்கே உள்ளது
plots drawn to scale from the sizes in the deeds|பத்திரங்களில் உள்ள அளவுகளின்படி அளவுகோலில் வரையப்பட்ட மனைகள்
Show only the block of this property|இந்தச் சொத்தின் தொகுதியை மட்டும் காட்டு
Show the other blocks|மற்ற தொகுதிகளைக் காட்டு
Position not stated|இடம் குறிப்பிடப்படவில்லை
These plots have no neighbour named in their deeds, so they cannot be placed.|இந்த மனைகளின் பத்திரங்களில் அண்டை மனை குறிப்பிடப்படவில்லை, அதனால் இடம் வைக்க முடியாது.
Boundaries that do not fit together|ஒன்றோடொன்று பொருந்தாத எல்லைகள்
Where deeds disagree, the drawing follows the larger number of statements. Check these against the original deeds: some are typing slips, others may matter in a boundary dispute.|பத்திரங்கள் முரண்படும் இடத்தில், வரைபடம் அதிக எண்ணிக்கையிலான கூற்றுகளைப் பின்பற்றுகிறது. இவற்றை அசல் பத்திரங்களுடன் ஒப்பிடுங்கள்: சில தட்டச்சுப் பிழைகள், சில எல்லைத் தகராறில் முக்கியமானவை.
says|கூறுகிறது
is on its|அதன் பக்கத்தில் உள்ளது:
the drawing has|வரைபடத்தில் உள்ளது
there|அங்கே
north|வடக்கு
south|தெற்கு
east|கிழக்கு
west|மேற்கு
Other shares of this plot|இந்த மனையின் மற்ற பங்குகள்
The plot is held in undivided shares; these deeds are about the shares of other people, not this property's owner.|மனை பிரிபடாத பாகங்களாக உள்ளது; இந்த ஆவணங்கள் மற்றவர்களின் பங்குகள் பற்றியவை, இந்தச் சொத்தின் உரிமையாளருடையவை அல்ல.
Reject the entries not yet decided in this group? Do this only after checking that none of them is about this property.|இந்தக் குழுவில் முடிவு செய்யப்படாத பதிவுகளை நிராகரிக்கவா? அவற்றில் எதுவும் இந்தச் சொத்தைப் பற்றியது அல்ல என்று சரிபார்த்த பின்னரே இதைச் செய்யுங்கள்.
Reject the rest|மீதியை நிராகரி
another share of this plot|இந்த மனையின் வேறு பங்கு
1 property|1 சொத்து
properties|சொத்துகள்
Show|காட்டு
In no project yet|இன்னும் எந்தத் திட்டத்திலும் இல்லை
Search projects and properties|திட்டங்கள் மற்றும் சொத்துகளைத் தேடு
Search a project, or a property by ID, name, owner or survey number…|ஒரு திட்டத்தை, அல்லது ஒரு சொத்தை எண், பெயர், உரிமையாளர் அல்லது சர்வே எண் மூலம் தேடுங்கள்…
Search|தேடு
Click a project to open it: its workflow and its properties are on separate tabs there.|ஒரு திட்டத்தைத் திறக்க அதைக் கிளிக் செய்யுங்கள்: அதன் பணிமுறையும் சொத்துகளும் அங்கே தனித் தாவல்களில் உள்ளன.
Properties found for|கண்டறியப்பட்ட சொத்துகள்:
No property matches.|எந்தச் சொத்தும் பொருந்தவில்லை.
1 property is in no project.|1 சொத்து எந்தத் திட்டத்திலும் இல்லை.
properties are in no project.|சொத்துகள் எந்தத் திட்டத்திலும் இல்லை.
Hide them|மறை
Show them|காட்டு
Every step is approved. On the Properties tab, open a property's record to see all its sections, or create its report.|அனைத்துப் படிகளும் ஒப்புதல் பெற்றன. சொத்துகள் தாவலில், ஒரு சொத்தின் பதிவைத் திறந்து அனைத்துப் பகுதிகளையும் காணலாம், அல்லது அதன் அறிக்கையை உருவாக்கலாம்.
This project has no property yet. Register it with ＋ Register property, or add one already registered below.|இந்தத் திட்டத்தில் இன்னும் சொத்து இல்லை. ＋ சொத்தைப் பதிவு செய் மூலம் பதிவு செய்யுங்கள், அல்லது ஏற்கனவே பதிவான ஒன்றைக் கீழே சேர்க்கவும்.
This project has no property yet.|இந்தத் திட்டத்தில் இன்னும் சொத்து இல்லை.
Add a property already registered|ஏற்கனவே பதிவான சொத்தைச் சேர்
Your session has ended. Sign in again to carry on where you were.|உங்கள் அமர்வு முடிந்தது. நீங்கள் இருந்த இடத்திலிருந்து தொடர மீண்டும் உள்நுழையுங்கள்.
Page not found|பக்கம் கிடைக்கவில்லை
This address does not lead to a page. It may have been typed wrongly, or the page has moved.|இந்த முகவரி எந்தப் பக்கத்துக்கும் செல்லவில்லை. தவறாகத் தட்டச்சு செய்யப்பட்டிருக்கலாம், அல்லது பக்கம் மாறியிருக்கலாம்.
Fields marked * must be filled.|* குறியிட்ட புலங்களை நிரப்ப வேண்டும்.
The server could not be reached. Check the connection, then try again.|சேவையகத்தை அணுக முடியவில்லை. இணைப்பைச் சரிபார்த்து மீண்டும் முயலுங்கள்.
Try again|மீண்டும் முயல்
No project yet. Start with a project: choose its type and manager, then register its properties inside it.|இன்னும் திட்டம் இல்லை. ஒரு திட்டத்துடன் தொடங்குங்கள்: அதன் வகையையும் மேலாளரையும் தேர்ந்தெடுத்து, அதற்குள் சொத்துகளைப் பதிவு செய்யுங்கள்.
No project is yours yet. An administrator creates a project and names its manager; it then shows here and under Projects.|இன்னும் உங்களுக்குத் திட்டம் இல்லை. நிர்வாகி ஒரு திட்டத்தை உருவாக்கி அதன் மேலாளரைக் குறிப்பிடுவார்; பின்னர் அது இங்கும் திட்டங்கள் பக்கத்திலும் தெரியும்.
＋ Add an account|＋ கணக்கைச் சேர்
Skip to the page|பக்கத்துக்குச் செல்
Certificates of this project|இந்தத் திட்டத்தின் சான்றிதழ்கள்
Certificate files|சான்றிதழ் கோப்புகள்
＋ Upload certificates|＋ சான்றிதழ்களைப் பதிவேற்று
Uploading|பதிவேற்றுகிறது
uploaded|பதிவேற்றப்பட்டது
not taken|ஏற்கப்படவில்லை
Upload the Encumbrance Certificate PDFs from TNREGINET here once, several at a time. Every property of the project is read from them. A certificate uploaded on a property is counted too.|TNREGINET வில்லங்கச் சான்றிதழ் PDF-களை இங்கே ஒருமுறை, பலவற்றை ஒன்றாகப் பதிவேற்றுங்கள். திட்டத்தின் ஒவ்வொரு சொத்தும் அவற்றிலிருந்து படிக்கப்படும். ஒரு சொத்தில் பதிவேற்றிய சான்றிதழும் கணக்கில் சேரும்.
No certificate yet. Upload the certificates of the survey numbers this project is about.|இன்னும் சான்றிதழ் இல்லை. இந்தத் திட்டம் தொடர்பான சர்வே எண்களின் சான்றிதழ்களைப் பதிவேற்றுங்கள்.
Certificate|சான்றிதழ்
Period searched|தேடிய காலம்
Entries|பதிவுகள்
on the property|சொத்தில்
Could not be read|படிக்க முடியவில்லை
What the certificates say|சான்றிதழ்கள் கூறுவது
Others say|மற்றவை கூறுவது
stated by|கூறியவை
Survey numbers searched|தேடிய சர்வே எண்கள்
Years covered|உள்ளடக்கிய ஆண்டுகள்
No gap|இடைவெளி இல்லை
gap|இடைவெளி
gaps|இடைவெளிகள்
Covered|உள்ளடக்கப்பட்டது
A title is searched for 30 years, up to today. A period no certificate covers must be downloaded and uploaded.|உரிமை 30 ஆண்டுகளுக்கு, இன்று வரை தேடப்படும். எந்தச் சான்றிதழும் உள்ளடக்காத காலத்துக்குப் பதிவிறக்கிப் பதிவேற்ற வேண்டும்.
certificate|சான்றிதழ்
days|நாட்கள்
Properties found in the certificates|சான்றிதழ்களில் கண்டறிந்த சொத்துகள்
Properties found|கண்டறிந்த சொத்துகள்
sub-division|உட்பிரிவு
sub-divisions|உட்பிரிவுகள்
plot|மனை
Tick the sub-divisions this project is about. Every plot in them is registered as it stands; open one to choose single plots or a flat's share.|இந்தத் திட்டம் தொடர்பான உட்பிரிவுகளைத் தேர்ந்தெடுங்கள். அவற்றிலுள்ள ஒவ்வொரு மனையும் அப்படியே பதிவு செய்யப்படும்; தனி மனைகளையோ ஒரு குடியிருப்பின் பங்கையோ தேர்வு செய்ய ஒன்றைத் திறக்கவும்.
Every plot is registered as it stands; open the sub-division to choose single plots or a flat's share.|ஒவ்வொரு மனையும் அப்படியே பதிவு செய்யப்படும்; தனி மனைகளையோ ஒரு குடியிருப்பின் பங்கையோ தேர்வு செய்ய உட்பிரிவைத் திறக்கவும்.
No plot or land could be read from the entries.|பதிவுகளிலிருந்து மனையோ நிலமோ படிக்க முடியவில்லை.
Choose sub-division|உட்பிரிவைத் தேர்ந்தெடு
land, no plot numbers|நிலம், மனை எண்கள் இல்லை
All in this project|அனைத்தும் இந்தத் திட்டத்தில்
In this project|இந்தத் திட்டத்தில்
Registered|பதிவு செய்யப்பட்டது
Land without a plot number|மனை எண் இல்லாத நிலம்
Flat|குடியிருப்பு
an undivided share of plot|மனையின் பிரிபடாத பங்கு:
Present holder on record|பதிவின்படி தற்போதைய உரிமையாளர்
Choose all of survey|சர்வே முழுவதையும் தேர்ந்தெடு:
Register the chosen in this project|தேர்ந்தெடுத்தவற்றை இந்தத் திட்டத்தில் பதிவு செய்
Registering…|பதிவு செய்கிறது…
Clear|நீக்கு
property added to the project|சொத்து திட்டத்தில் சேர்க்கப்பட்டது
properties added to the project|சொத்துகள் திட்டத்தில் சேர்க்கப்பட்டன
Certificates and years covered|சான்றிதழ்களும் உள்ளடக்கிய ஆண்டுகளும்
People and who dealt with whom|நபர்களும் யார் யாருடன் பரிவர்த்தனை செய்தனர் என்பதும்
Only the deeds of|இதன் ஆவணங்கள் மட்டும்:
Show everyone in all the certificates|அனைத்துச் சான்றிதழ்களிலும் உள்ள அனைவரையும் காட்டு
From (seller or giver)|யாரிடமிருந்து (விற்பவர் / கொடுப்பவர்)
To (buyer or receiver)|யாருக்கு (வாங்குபவர் / பெறுபவர்)
This file is not an Encumbrance Certificate from TNREGINET. Use the certificate PDF as downloaded, not a scan or photo.|இந்தக் கோப்பு TNREGINET வில்லங்கச் சான்றிதழ் அல்ல. பதிவிறக்கிய சான்றிதழ் PDF-ஐயே பயன்படுத்துங்கள்; ஸ்கேன் அல்லது புகைப்படம் அல்ல.
This certificate is already uploaded for this project|இந்தச் சான்றிதழ் இந்தத் திட்டத்துக்கு ஏற்கனவே பதிவேற்றப்பட்டுள்ளது
Choose up to 200 properties|200 சொத்துகள் வரை தேர்ந்தெடுங்கள்
Choose from the properties found in the certificates|சான்றிதழ்களில் கண்டறிந்த சொத்துகளிலிருந்து தேர்ந்தெடுங்கள்
What the certificates show for this property|இந்தச் சொத்துக்குச் சான்றிதழ்கள் காட்டுவது
not recorded yet|இன்னும் பதிவு செய்யப்படவில்லை
Not recorded yet|இன்னும் பதிவு செய்யப்படவில்லை
All recorded|அனைத்தும் பதிவு செய்யப்பட்டன
No Encumbrance Certificate has been uploaded for this property or its project. Upload it under Documents, or on the project's Certificates tab.|இந்தச் சொத்துக்கோ அதன் திட்டத்துக்கோ வில்லங்கச் சான்றிதழ் பதிவேற்றப்படவில்லை. ஆவணங்கள் பகுதியிலோ திட்டத்தின் சான்றிதழ்கள் தாவலிலோ பதிவேற்றுங்கள்.
Read by software from the certificates below. An entry counts only once a person has accepted it into the registers and a second person has verified it.|கீழுள்ள சான்றிதழ்களிலிருந்து மென்பொருள் படித்தது. ஒருவர் பதிவேட்டில் ஏற்று, இரண்டாம் நபர் சரிபார்த்த பின்னரே ஒரு பதிவு கணக்கில் கொள்ளப்படும்.
certificate of the project|திட்டத்தின் சான்றிதழ்
In the registers|பதிவேடுகளில்
No entry of these certificates names this property.|இந்தச் சான்றிதழ்களின் எந்தப் பதிவும் இந்தச் சொத்தைக் குறிப்பிடவில்லை.
Also entries that may be about this property|இந்தச் சொத்தைப் பற்றியதாக இருக்கக்கூடிய பதிவுகளும்
Checked|சரிபார்ப்பு
File missing on the server|சேவையகத்தில் கோப்பு இல்லை
The stored file of a certificate is missing on the server, so it cannot be read. Upload it again, or restore the documents folder from a backup.|ஒரு சான்றிதழின் சேமித்த கோப்பு சேவையகத்தில் இல்லை; எனவே அதைப் படிக்க முடியாது. மீண்டும் பதிவேற்றுங்கள், அல்லது ஆவணக் கோப்புறையை காப்புப்பிரதியிலிருந்து மீட்டெடுங்கள்.
Deeds in the certificates, oldest first|சான்றிதழ்களிலுள்ள ஆவணங்கள், பழையது முதலில்
Deeds, oldest first|ஆவணங்கள், பழையது முதலில்
Deed history|ஆவண வரலாறு
No certificate has been read for this yet.|இதற்கு இன்னும் சான்றிதழ் படிக்கப்படவில்லை.
Read by software from the certificates. “Came from” is the earlier deed a deed names as its source: ✓ when that deed is in the certificates too.|சான்றிதழ்களிலிருந்து மென்பொருள் படித்தது. “மூல ஆவணம்” என்பது ஓர் ஆவணம் தன் மூலமாகக் குறிப்பிடும் முந்தைய ஆவணம்: அதுவும் சான்றிதழ்களில் இருந்தால் ✓.
deed names a source that is not in the certificates.|ஆவணம் சான்றிதழ்களில் இல்லாத மூலத்தைக் குறிப்பிடுகிறது.
deeds name a source that is not in the certificates.|ஆவணங்கள் சான்றிதழ்களில் இல்லாத மூலத்தைக் குறிப்பிடுகின்றன.
mortgage has no release in the certificates.|அடமானத்துக்குச் சான்றிதழ்களில் விடுவிப்பு இல்லை.
mortgages have no release in the certificates.|அடமானங்களுக்குச் சான்றிதழ்களில் விடுவிப்பு இல்லை.
doc|ஆவணம்
in|இல்
Loan|கடன்
no release found|விடுவிப்பு காணப்படவில்லை
released by|விடுவித்தது:
Came from|மூல ஆவணம்
not in the certificates|சான்றிதழ்களில் இல்லை
Show less|குறைவாகக் காட்டு
Show all|முழுவதும் காட்டு
Back to the properties found|கண்டறிந்த சொத்துகளுக்குத் திரும்பு
Choose a sub-division or a plot under Properties found, and press History.|கண்டறிந்த சொத்துகளில் ஓர் உட்பிரிவையோ மனையையோ தேர்ந்தெடுத்து, வரலாறு என்பதை அழுத்துங்கள்.
Choose a sub-division or a plot|ஓர் உட்பிரிவையோ மனையையோ தேர்ந்தெடுங்கள்
Choose PDF files|PDF கோப்புகளைத் தேர்ந்தெடுங்கள்
Encumbrance Certificate files|வில்லங்கச் சான்றிதழ் கோப்புகள்
or drop the PDF files here. Several can be chosen together.|அல்லது PDF கோப்புகளை இங்கே இழுத்து விடுங்கள். பலவற்றை ஒன்றாகத் தேர்ந்தெடுக்கலாம்.
Drop the PDF files to upload them|பதிவேற்ற PDF கோப்புகளை இங்கே விடுங்கள்
Drag the certificate PDFs onto this box, or use the button. Several can be chosen together.|சான்றிதழ் PDF-களை இந்தப் பெட்டியில் இழுத்து விடுங்கள், அல்லது பொத்தானைப் பயன்படுத்துங்கள். பலவற்றை ஒன்றாகத் தேர்ந்தெடுக்கலாம்.
already there|ஏற்கனவே உள்ளது
Show the workflow|பணிமுறையைக் காட்டு
By task|பணி வாரியாக
By property|சொத்து வாரியாக
Each task is done for every property on its own: its own person, dates and approval.|ஒவ்வொரு பணியும் ஒவ்வொரு சொத்துக்கும் தனியாகச் செய்யப்படும்: தனி நபர், தேதிகள், ஒப்புதல்.
properties approved|சொத்துகள் ஒப்புதல் பெற்றன
Timeline|காலவரிசை
This project has no steps yet.|இந்தத் திட்டத்தில் இன்னும் படிகள் இல்லை.
Each bar is a task from its start to its due date. A later stage starts when the stage before it ends. An outlined bar has no dates yet: it is placed from its working days.|ஒவ்வொரு பட்டையும் ஒரு பணியின் தொடக்கம் முதல் கெடு தேதி வரை. முந்தைய நிலை முடிந்ததும் அடுத்த நிலை தொடங்கும். வெற்றுக் கோட்டுப் பட்டைக்கு இன்னும் தேதிகள் இல்லை: அது வேலை நாட்களின்படி வைக்கப்பட்டுள்ளது.
planned, no dates yet|திட்டமிட்டது, இன்னும் தேதி இல்லை
task is late|பணி தாமதம்
tasks are late|பணிகள் தாமதம்
`;

const months = { Jan: "ஜன.", Feb: "பிப்.", Mar: "மார்.", Apr: "ஏப்.", May: "மே", Jun: "ஜூன்", Jul: "ஜூலை", Aug: "ஆக.", Sep: "செப்.", Oct: "அக்.", Nov: "நவ.", Dec: "டிச." };

// Phrases that carry a number or a name. `t` translates the captured words.
const patterns = [
  [/^(\d+) waiting to sync$/, m => `${m[1]} ஒத்திசைக்கக் காத்திருக்கின்றன`],
  [/^(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/, (m, t) => `${m[1]} ${months[m[2]]} ${m[3]}`],
  [/^\+ ?([\d.]+%) this month$/, m => `இந்த மாதம் +${m[1]}`],
  [/^(\d+) received this week$/, m => `இந்த வாரம் ${m[1]} வந்தவை`],
  [/^(\d+) approaching SLA$/, m => `${m[1]} பணிகளின் SLA கெடு நெருங்குகிறது`],
  [/^(\d+) properties$/, m => `${m[1]} சொத்துகள்`],
  [/^(\d+) pages$/, m => `${m[1]} பக்கங்கள்`],
  [/^(\d+) min ago$/, m => `${m[1]} நிமிடங்களுக்கு முன்`],
  [/^1 hour ago$/, () => "1 மணி நேரத்திற்கு முன்"],
  [/^(\d+) hours ago$/, m => `${m[1]} மணி நேரத்திற்கு முன்`],
  [/^(\d+) documents indexed$/, m => `${m[1]} ஆவணங்கள் அட்டவணைப்படுத்தப்பட்டன`],
  [/^(\d+ \/ \d+) documents$/, m => `${m[1]} ஆவணங்கள்`],
  [/^(\d+) reviewed$/, m => `${m[1]} ஆய்வு செய்தவை`],
  [/^(\d+) pending$/, m => `${m[1]} நிலுவை`],
  [/^(\d+) high priority$/, m => `${m[1]} உயர் முன்னுரிமை`],
  [/^(\d+) linked$/, m => `${m[1]} இணைக்கப்பட்டவை`],
  [/^(\d+) shown$/, m => `${m[1]} காட்டப்படுகின்றன`],
  [/^([\d.]+) days$/, m => `${m[1]} நாட்கள்`],
  [/^Target: (\d+) days$/, m => `இலக்கு: ${m[1]} நாட்கள்`],
  [/^Survey (\d.*)$/, m => `சர்வே எண் ${m[1]}`],
  [/^([\d,]+) sq\.ft built-up$/, m => `${m[1]} ச.அடி கட்டடப் பரப்பு`],
  [/^([\d,]+) sq\.ft UDS$/, m => `${m[1]} ச.அடி UDS`],
  [/^([\d,]+) sq\.ft$/, m => `${m[1]} ச.அடி`],
  [/^(.+) Sub-Registrar Office$/, m => `${m[1]} சார் பதிவாளர் அலுவலகம்`],
  [/^Comparable ([A-Z])$/, m => `ஒப்பீட்டுச் சொத்து ${m[1]}`],
  [/^(Stage|Risk|Registered owner|Property reference): (.+)$/, (m, t) => `${t(m[1])}: ${t(m[2])}`],
  [/^Required: (.+)$/, m => `தேவையான விவரங்கள்: ${m[1]}`],
  [/^(\S+) registered\.$/, m => `${m[1]} பதிவு செய்யப்பட்டது.`],
  [/^(\S+) created\.$/, m => `${m[1]} உருவாக்கப்பட்டது.`],
];

export default {
  entries: new Map(entries.split("\n").filter(Boolean).map(line => line.split("|"))),
  patterns,
};
