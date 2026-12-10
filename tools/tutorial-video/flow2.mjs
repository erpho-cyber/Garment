// Scenes 6-21 (imported by flow.mjs)
const firstRow = (t) => t.page.locator('table tbody tr').first();

export const SCENES2 = [
  // -------------------------------------------------------- 6. QUOTATION
  {
    id: '06-quotation', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Step 4 · Vendor Quotation');
      await t.say('अब कपड़ा खरीदना है। पहले vendor से rate लिया जाता है। Procurement में Vendor Quotations खोलिए।', () => t.nav('Procurement', 'Vendor Quotations'));
      await t.say('"New quotation" दबाइए।', () => t.btn('New quotation'));
      await t.say('Vendor चुनिए, Rajasthan Fabrics, और यह किस order के लिए है।', async () => { await t.pick('q-vendor', 'Rajasthan'); await t.pick('q-order', 'SO-00001'); });
      await t.say('Item में Fabric, और sub category में बारह oz चुनिए।', async () => { await t.pick('q-item', 'Fabric'); await t.pick('q-sub', '12 oz'); });
      await t.say('Unit meter, quantity नौ सौ अठारह, और vendor का rate पचासी रुपये।', async () => {
        await t.pick('q-uom', 'Mtrs'); await t.type('#q-qty', '918'); await t.type('#q-rate', '85');
      });
      await t.say('"Raise quotation" दबाइए। Amount, यानी quantity गुणा rate, server खुद calculate करता है।', () => t.btn('Raise quotation'));
      await t.say('Quotation बन गया और authorisation के लिए रुका है। जब तक Director approve न करें, इस पर खरीदारी नहीं हो सकती।',
        async () => { await t.page.waitForURL(/\/quotations\/.+/); await t.highlight(t.page.getByText(/awaiting authorisation/).first(), 1500); });
      await t.say('अगर एक ही item के लिए कई vendors के quotation हों, तो यहीं नीचे उनकी तुलना भी दिखती है।', () => t.scroll(400));
    },
  },

  // --------------------------------------------- 7. DIRECTOR: QUOTATION
  {
    id: '07-approve-quotation', as: 'dinesh',
    async run(t) {
      await t.go('/quotations'); t.ready();
      await t.tag('Director · दिनेश सर');
      await t.say('अब Director के login में quotation खोलते हैं।', () => t.click(firstRow(t)));
      await t.say('Rate और quantity देखकर "Approve" दबाइए, और confirm कीजिए।', async () => { await t.btn('Approve'); await t.dialog('Approve', 'Rate is fine'); });
      await t.say('Quotation approve हो गया। अब इस पर Purchase Order बन सकता है।', () => t.pause(600));
    },
  },

  // ------------------------------------------------------- 8. PURCHASE ORDER
  {
    id: '08-po', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Step 5 · Purchase Order');
      await t.say('Procurement में Purchase Orders खोलिए और "New purchase order" दबाइए।', async () => { await t.nav('Procurement', 'Purchase Orders'); await t.btn('New purchase order'); });
      await t.say('Vendor, Order number, और approve हुआ quotation चुनिए।', async () => {
        await t.pick('vendorId', 'Rajasthan'); await t.pick('orderId', 'SO-00001'); await t.pick('quotationId', 'QT-');
      });
      await t.say('Order mode में "As per style" चुनिए। इसका मतलब है कि PO, style के BOM की requirement से ज़्यादा नहीं हो सकता।', () => t.pick('orderMode', 'As per style'));
      await t.say('Item, sub category और unit भरिए।', async () => { await t.pick('item', 'Fabric'); await t.pick('subCategory', '12 oz'); await t.pick('uom', 'Mtrs'); });
      await t.say('Quantity नौ सौ अठारह meter, rate पचासी, और HSN code डालिए।', async () => {
        await t.type('#orderQty', '918'); await t.type('#rate', '85'); await t.type('#hsnCode', '52081290');
      });
      await t.say('कपड़े की GSM, content और colour भी चुनिए, ताकि stock सही नाम से बने।', async () => {
        await t.pick('gsm', '340'); await t.pick('content', '100% Cotton'); await t.pick('colorCode', 'Navy Blue');
      });
      await t.say('"Raise purchase order" दबाइए।', () => t.btn('Raise purchase order'));
      await t.say('ऊपर Traceability देखिए: Buyer order से quotation, और quotation से यह PO, पूरी कड़ी जुड़ी हुई है।',
        async () => { await t.page.waitForURL(/\/purchase-orders\/.+/); await t.highlight(t.page.getByText('Traceability').first(), 1800); });
      await t.say('Style की requirement भी यहाँ freeze हो जाती है। PO भी Director की approval के लिए जाता है।', () => t.scroll(420));
    },
  },

  // ---------------------------------------------------- 9. DIRECTOR: PO
  {
    id: '09-approve-po', as: 'dinesh',
    async run(t) {
      await t.go('/purchase-orders'); t.ready();
      await t.tag('Director · दिनेश सर');
      await t.say('Director के login में PO खोलिए।', () => t.click(firstRow(t)));
      await t.say('सब ठीक है तो "Approve" दबाइए।', async () => { await t.btn('Approve'); await t.dialog('Approve', 'OK'); });
      await t.say('PO approve हो गया। इसे Print करके vendor को भेज सकते हैं। अब माल आने का इंतज़ार है।',
        () => t.highlight(t.page.getByRole('button', { name: 'Print', exact: true })));
    },
  },

  // ------------------------------------------------------- 10. GATE PASS
  {
    id: '10-gatepass', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Step 6 · Gate Pass');
      await t.say('जब vendor की गाड़ी gate पर आती है, सबसे पहले Gate Pass बनता है। Stores में Gate Pass खोलिए।', () => t.nav('Stores', 'Gate Pass'));
      await t.say('"New gate pass" दबाइए और vendor चुनिए।', async () => { await t.btn('New gate pass'); await t.pick('gp-vendor', 'Rajasthan'); });
      await t.say('Type Inward है, यानी माल अंदर आ रहा है। गाड़ी का नंबर और driver का नाम लिखिए।', async () => {
        await t.type('#gp-vehicle', 'RJ 14 GA 1234'); await t.type('#gp-driver', 'Ramesh Kumar');
      });
      await t.say('"Raise gate pass" दबाइए, और "Admit" से गाड़ी को अंदर आने दीजिए।', async () => {
        await t.btn('Raise gate pass'); await t.page.waitForTimeout(600); await t.click(t.modal().getByRole('button', { name: 'Admit', exact: true }));
        await t.page.waitForURL(/\/gate-passes\/.+/);
      });
      await t.say('अब बताइए कि यह माल किस document का है। "Allocate to a document" दबाइए।', () => t.btn('Allocate to a document'));
      await t.say('PO number डालिए, और purpose चुनिए। यह कपड़ा dyeing के लिए जाएगा।', async () => {
        await t.type('#alloc-doc', 'RF-005'); await t.pick('alloc-purpose', 'Dyeing');
      });
      await t.say('Allocate कीजिए। Item और quantity PO से अपने-आप आ गए।', () => t.dialog('Allocate'));
      await t.say('माल गिनने के बाद "Clear the pass" दबाइए, और जितना असल में आया वह quantity लिखिए।', () => t.btn('Clear the pass'));
      await t.say('नौ सौ अठारह meter पूरा आया है। Confirm कीजिए।', () => t.dialog('Clear the pass', 'Counted at gate, 2 rolls'));
      await t.say('Gate pass clear हो गया। अब store में GRN बनेगा।', () => t.pause(600));
    },
  },

  // ------------------------------------------------------------- 11. GRN
  {
    id: '11-grn', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Step 7 · GRN (Goods Received)');
      await t.say('Stores में Goods Received खोलिए, और "Post a receipt" दबाइए।', async () => { await t.nav('Stores', 'Goods Received'); await t.btn('Post a receipt'); });
      await t.say('सिर्फ़ approved PO ही यहाँ दिखते हैं। अपना PO चुनिए।', () => t.pick('purchaseOrderId', 'RF-005'));
      await t.say('Vendor का bill number और receiving quantity डालिए। Rate और HSN, PO से अपने-आप आ गए।', async () => {
        await t.type('#billNo', 'RF/2026/771'); await t.type('#receivingQty', '918');
      });
      await t.say('GST rate चुनिए।', () => t.pick('gstRatePct', '5%'));
      const m = t.modal();
      await t.say('कपड़ा roll के हिसाब से track होता है। दो roll आए हैं, इसलिए "Add a roll" दो बार दबाइए।', async () => {
        await t.btn('Add a roll', m); await t.btn('Add a roll', m);
      });
      await t.say('पहला roll चार सौ साठ meter, और दूसरा चार सौ अट्ठावन meter। Width भी लिखिए।', async () => {
        const rows = m.locator('tbody tr');
        await t.type(rows.nth(0).locator('input').nth(1), '460'); await t.type(rows.nth(0).locator('input').nth(2), '58');
        await t.type(rows.nth(1).locator('input').nth(1), '458'); await t.type(rows.nth(1).locator('input').nth(2), '58');
      });
      await t.say('Rolls का total, receipt के बराबर होना ज़रूरी है। "Post receipt" दबाइए।', () => t.btn('Post receipt', m));
      await t.say('GRN post हो गया। साथ ही दोनों rolls बने, और stock ledger में entry हो गई, सब एक साथ।',
        async () => { await t.page.waitForURL(/\/grns\/.+/); await t.page.waitForLoadState('networkidle'); await t.scroll(700); });
      await t.say('अब Inventory में Stock on Hand खोलिए। नौ सौ अठारह meter कपड़ा Main Store में दिख रहा है, उसकी value के साथ।', async () => {
        await t.nav('Stores', 'Inventory'); await t.click(t.page.getByText('Stock on Hand').first());
      });
    },
  },

  // --------------------------------------------------------- 12. JOB WORK
  {
    id: '12-jobwork', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Step 8 · Job Work (Dyeing)');
      await t.say('अब कपड़ा रंगाई, यानी dyeing, के लिए बाहर जाएगा। उससे पहले Job Work order बनता है। Processing में Job Work खोलिए।', () => t.nav('Processing', 'Job Work'));
      await t.say('"New job work" दबाइए। Process में Dyeing चुनिए।', async () => { await t.btn('New job work'); await t.pick('process', 'Dyeing'); });
      await t.say('कौन सा roll जाएगा, और किस dyeing unit में। सिर्फ़ dyeing वाले vendors ही दिखते हैं।', async () => {
        await t.pick('rollId', 'FAB-011'); await t.pick('vendorId', 'Shilpa');
      });
      await t.say('Order चुनिए। Colour, content और GSM roll से अपने-आप भर गए।', () => t.pick('orderId', 'SO-00001'));
      await t.say('Quantity चार सौ साठ meter और रंगाई का rate डालिए। Shrinkage की सीमा भी यहाँ दिखती है।', async () => {
        await t.type('#qty', '460'); await t.type('#rate', '18'); await t.highlight('#standardShrinkagePct');
      });
      await t.say('"Raise dyeing job" दबाइए, और फिर "Submit for approval"।', async () => {
        await t.btn('Raise dyeing job'); await t.page.waitForURL(/\/job-works\/.+/); await t.btn('Submit for approval');
      });
      await t.say('Job work Director के पास approval के लिए चला गया। Approval के बाद ही कपड़ा बाहर जा सकता है।', () => t.pause(500));
    },
  },
  {
    id: '13-approve-jobwork', as: 'dinesh',
    async run(t) {
      await t.go('/job-works'); t.ready();
      await t.tag('Director · दिनेश सर');
      await t.say('Director job work खोलकर "Approve" करते हैं।', async () => { await t.click(firstRow(t)); await t.btn('Approve'); });
      await t.say('Approve हो गया। अब store से कपड़ा dyeing unit को issue किया जा सकता है।', () => t.pause(800));
    },
  },

  // -------------------------------------------- 14. FABRIC ISSUE + RETURN
  {
    id: '14-issue-dyeing', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Step 9 · Fabric Issue');
      const main = t.page.locator('main');
      await t.say('Stores में Fabric Issue खोलिए, और "Issue fabric" दबाइए। यह screen mobile पर भी आसानी से चलती है।', async () => {
        await t.nav('Stores', 'Fabric Issue'); await t.btn('Issue fabric');
      });
      await t.say('Step एक: roll चुनिए। Roll number scan भी कर सकते हैं।', () => t.click(main.getByRole('button', { name: /FAB-011/ })));
      await t.say('Step दो: order चुनिए।', () => t.click(main.getByRole('button', { name: /SO-00001/ })));
      await t.say('Step तीन: कपड़ा किस काम के लिए जा रहा है। Dyeing चुनिए, और dyeing unit चुनकर Continue दबाइए।', async () => {
        await t.click(main.getByRole('button', { name: /^Dyeing/ })); await t.select(main.locator('select'), 'Shilpa Tex'); await t.btn('Continue');
      });
      await t.say('Step चार: कितना कपड़ा। Max दबाने से पूरा roll आ जाता है। Issue करने वाले का नाम चुनिए।', async () => {
        await t.btn('Max'); await t.select(main.locator('select').last(), 'Maharaj Singh (EMP-001)');
      });
      await t.say('"Issue fabric" दबाइए, और summary देखकर confirm कीजिए।', async () => {
        await t.btn('Issue fabric'); await t.page.waitForTimeout(600); await t.click(t.modal().getByRole('button', { name: 'Issue', exact: true }));
        await t.page.waitForURL(/\/fabric-issues\/[0-9a-f-]{36}/);
      });
      await t.say('Stock movement देखिए: कपड़ा Main Store से निकलकर dyeing vendor की location पर गया। कपड़ा अभी भी company का ही है।', () => t.scroll(600));
      await t.tag('Dyeing Return');
      await t.say('जब रंगा हुआ कपड़ा वापस आता है, Job Work खोलिए, और "Book a return" दबाइए।', async () => {
        await t.nav('Processing', 'Job Work'); await t.click(firstRow(t)); await t.btn('Book a return');
      });
      await t.say('चार सौ उनचास meter वापस आया। System खुद shrinkage निकालता है। सीमा से ज़्यादा हो, तो roll scrutiny के लिए रुक जाता है।', async () => {
        await t.type('#qty-stepper-input', '449'); await t.type(t.modal().locator('textarea'), 'Dyed lot received'); await t.pause(600);
      });
      await t.say('"Book the return" दबाइए।', () => t.btn('Book the return'));
      await t.say('Return book हो गया। Roll अब quality check, यानी Fabric Scrutiny, के लिए hold पर है।', () => t.highlight(t.page.getByText(/held for scrutiny/).first(), 1500));
    },
  },

  // --------------------------------------------------------- 15. SCRUTINY
  {
    id: '15-scrutiny', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Step 10 · Fabric Scrutiny');
      await t.say('QC टीम कपड़ा जाँचती है। Processing में Fabric Scrutiny खोलिए, और "Record a finding" दबाइए।', async () => {
        await t.nav('Processing', 'Fabric Scrutiny'); await t.btn('Record a finding');
      });
      await t.say('जाँचा गया roll और order चुनिए।', async () => { await t.pick('rollId', 'FAB-011'); await t.pick('orderId', 'SO-00001'); });
      await t.say('कौन सा defect मिला, और कितने meter में। यहाँ shade में हल्का फ़र्क मिला, छह meter में।', async () => {
        await t.pick('defectType', 'Dyeing Shade'); await t.type('#qtyAffected', '6');
      });
      await t.say('जाँच किसने की, और फ़ैसला किसे लेना है, वह चुनिए।', async () => { await t.pick('checkedByEmployeeId', 'Rekha'); await t.pick('authorisedBy', 'Dinesh Sir'); });
      await t.say('"Record the finding" दबाइए। यह सिर्फ़ जाँच का नतीजा है, roll पर फ़ैसला Director लेंगे।', () => t.btn('Record the finding'));
    },
  },
  {
    id: '16-scrutiny-decision', as: 'dinesh',
    async run(t) {
      await t.go('/scrutinies'); t.ready();
      await t.tag('Director · दिनेश सर');
      await t.say('Director scrutiny report खोलकर "Take the decision" दबाते हैं।', async () => {
        await t.click(firstRow(t)); await t.click(t.page.getByRole('button', { name: 'Take the decision' }).first());
      });
      await t.say('तीन विकल्प हैं: Accept, Rework या Reject। Defect buyer की सीमा में है, इसलिए Accept।', async () => {
        await t.type(t.modal().locator('tbody input[type=number]').first(), '6');
        await t.type(t.modal().locator('textarea'), 'Within buyer tolerance, release the roll');
      });
      await t.say('"Finalise as Accept" दबाइए। इसके बाद report lock हो जाती है। बदलाव सिर्फ़ Amend से होता है, पुराने record के साथ।', () => t.btn('Finalise as Accept'));
    },
  },

  // --------------------------------------------------- 17. CUTTING CHALLAN
  {
    id: '17-challan', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Step 11 · Cutting Challan');
      await t.say('अब cutting की तैयारी। Cutting में Cutting Challan खोलिए, और "New cutting challan" दबाइए।', async () => {
        await t.nav('Cutting', 'Cutting Challan'); await t.btn('New cutting challan');
      });
      const m = t.modal(); const cb = m.locator('input[role=combobox]');
      await t.say('Order चुनिए, और उसका approved plan। Challan सिर्फ़ approved plan पर ही बन सकता है।', async () => {
        await t.pickL(cb.nth(0), 'SO-00001'); await t.page.waitForTimeout(800); await t.pickL(cb.nth(1), 'PLN');
      });
      await t.say('Plan से cutting की ज़रूरत, BOM के हिसाब से, अपने-आप भर गई। अभी हम सिर्फ़ रंगे हुए roll को काट रहे हैं, इसलिए quantity चार सौ उनचास meter करते हैं।', async () => {
        const rows = m.locator('tbody tr');
        await t.click(rows.nth(1).getByRole('button', { name: 'Remove' }));
        await t.type(rows.nth(0).locator('input[type=number]'), '449');
      });
      await t.say('"Raise challan" दबाइए, और फिर approval के लिए submit कीजिए।', async () => {
        await t.btn('Raise challan', m); await t.page.waitForURL(/\/cutting-challans\/.+/); await t.btn('Submit for approval');
      });
    },
  },
  {
    id: '18-approve-challan', as: 'dinesh',
    async run(t) {
      await t.go('/cutting-challans'); t.ready();
      await t.tag('Director · दिनेश सर');
      await t.say('Director challan खोलकर approve करते हैं। Approval से fabric issue की इजाज़त मिलती है।', async () => { await t.click(firstRow(t)); await t.btn('Approve'); });
      await t.say('अब हर line पर दिखता है कि कितना कपड़ा issue हुआ, और कितना बाकी है।', () => t.highlight('table', 1500));
    },
  },

  // --------------------------------------------- 19. FABRIC ISSUE TO CUTTING
  {
    id: '19-issue-cutting', as: 'admin',
    async run(t) {
      await t.go('/fabric-issues/new'); t.ready();
      await t.tag('Step 12 · Fabric Issue to Cutting');
      const main = t.page.locator('main');
      await t.say('फिर से Fabric Issue। इस बार रंगा हुआ roll चुनिए, और order।', async () => {
        await t.click(main.getByRole('button', { name: /FAB-011/ })); await t.click(main.getByRole('button', { name: /SO-00001/ }));
      });
      await t.say('Purpose में Cutting चुनिए। Cutting के लिए challan की line बताना ज़रूरी है।', async () => {
        await t.click(main.getByRole('button', { name: /^Cutting/ }));
        await t.select(main.locator('select'), 'CC-0001 line 1 - Printed panel fabric: 449.0000 Mtrs outstanding'); await t.btn('Continue');
      });
      await t.say('Max दबाइए, issue करने वाला चुनिए, और Issue कीजिए।', async () => {
        await t.btn('Max'); await t.select(main.locator('select').last(), 'Maharaj Singh (EMP-001)');
        await t.btn('Issue fabric'); await t.page.waitForTimeout(600); await t.click(t.modal().getByRole('button', { name: 'Issue', exact: true }));
        await t.page.waitForURL(/\/fabric-issues\/[0-9a-f-]{36}/);
      });
      await t.say('कपड़ा अब Cutting Floor पर पहुँच गया है।', () => t.pause(600));
    },
  },

  // ---------------------------------------------------- 20. CUTTING ISSUE
  {
    id: '20-cutting-issue', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Step 13 · Cutting Issue');
      const main = t.page.locator('main');
      await t.say('आखिरी step: Cutting Issue। Cutting में Cutting Issue खोलिए, और "Issue cutting" दबाइए।', async () => {
        await t.nav('Cutting', 'Cutting Issue'); await t.btn('Issue cutting');
      });
      await t.say('Order चुनिए, फिर approved plan, और फिर वह fabric issue जिससे कपड़ा आया।', async () => {
        await t.click(main.getByRole('button', { name: /SO-00001/ })); await t.page.waitForTimeout(500);
        await t.click(main.getByRole('button', { name: /PA-/ })); await t.page.waitForTimeout(500);
        await t.click(main.getByRole('button', { name: /FI-012/ }));
      });
      await t.say('कटे हुए pieces किस stitching unit को जा रहे हैं, वह चुनिए।', async () => {
        await t.click(main.getByPlaceholder('Choose the receiving unit...'));
        await t.click(t.page.locator('[role="listbox"] [role="option"]').filter({ hasText: 'Unit 1' }).first());
      });
      const steps = main.locator('#qty-stepper-input');
      await t.say('चार सौ अस्सी pieces काटे गए और stitching को दिए, साथ में नौ सौ साठ handles।', async () => {
        await t.type(steps.nth(0), '480'); await t.type(steps.nth(1), '480'); await t.type(steps.nth(3), '960');
      });
      const nums = main.locator('input[type=number]:not(#qty-stepper-input)');
      await t.say('अब कपड़े का पूरा हिसाब: चार सौ उनचास meter मिला, चार सौ चालीस कटा, पाँच meter store वापस, और चार meter wastage।', async () => {
        await t.type(nums.nth(0), '449'); await t.type(nums.nth(1), '440'); await t.type(nums.nth(2), '5'); await t.type(nums.nth(3), '4');
      });
      await t.say('System जाँचता है कि हिसाब बराबर है। Wastage कभी अंदाज़े से नहीं भरा जाता।', () => t.highlight(main.getByText(/received =/).first(), 1500));
      await t.say('"Post the challan" दबाइए। यह pipeline का आखिरी document है। Post होने के बाद यह हमेशा के लिए lock हो जाता है, क्योंकि कटा हुआ कपड़ा वापस नहीं जुड़ सकता।', async () => {
        await t.click(main.getByRole('button', { name: 'Post the challan' })); await t.page.waitForTimeout(700);
      });
      await t.say('Confirm कीजिए। Post करने से पहले system दस अलग-अलग checks चलाता है।', async () => {
        await t.click(t.modal().getByRole('button', { name: 'Post the challan' })); await t.page.waitForURL(/\/cutting-issues\/[0-9a-f-]{36}/);
      });
      await t.say('Cutting challan post हो गया! ऊपर पूरी कड़ी देखिए: Buyer order, plan, plan approval, fabric issue, और cutting challan।',
        () => t.highlight(t.page.getByText('The whole chain').first(), 2000));
    },
  },

  // ------------------------------------------------------------- 21. WRAP
  {
    id: '21-wrap', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Reports & Audit');
      await t.say('अब Dashboard पर हर stage का काम दिख रहा है।', () => t.highlight('main', 1500));
      await t.say('Reports में हर module की report है, जिसे CSV में download भी कर सकते हैं।', () => t.nav('Dashboard', 'Reports'));
      await t.say('Administration के Audit Trail में दिखता है कि किसने, कब, क्या बदला।', () => t.nav('Administration', 'Audit Trail'));
      await t.say('Users में नए users बनाकर उन्हें role दे सकते हैं। हर user को सिर्फ़ उसके role की screens दिखती हैं।', () => t.nav('Administration', 'Users'));
      await t.tag('');
      await t.say('तो यह था पूरा flow: Masters, Buyer Order, Planning, Quotation, Purchase Order, Gate Pass, GRN, Dyeing, Scrutiny और Cutting।');
      await t.say('याद रखिए: हर ज़रूरी step पर Director की approval लगती है, और हर document पिछले document से जुड़ा रहता है। धन्यवाद!');
    },
  },
];
