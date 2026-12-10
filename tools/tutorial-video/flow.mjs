// The tutorial, scene by scene. Each t.say(line, action) = one Hindi voice line
// spoken while the action happens on screen.
const firstRow = (t) => t.page.locator('table tbody tr').first();

export const SCENES = [
  // ---------------------------------------------------------------- 1. INTRO
  {
    id: '01-intro', as: null,
    async run(t) {
      await t.go('/login'); t.ready();
      await t.tag('परिचय');
      await t.say('नमस्ते! Sekawati Impex ERP के इस tutorial में आपका स्वागत है।');
      await t.say('इस video में हम एक buyer order को शुरू से आखिर तक, यानी cutting issue तक, system में enter करना सीखेंगे।');
      await t.say('सबसे पहले login करते हैं। अपना username और password डालिए, और Sign in दबाइए।', () => t.login('admin'));
      await t.say('यह Dashboard है। यहाँ आपको हर stage पर कितना काम खुला है, वह एक नज़र में दिखता है।', () => t.highlight('main', 1500));
      await t.say('बाईं तरफ़ menu है। इसके groups उसी क्रम में हैं जिसमें काम होता है: Masters, Orders, Procurement, Stores, Processing और Cutting।',
        () => t.highlight(t.page.locator('nav.sidebar'), 2500));
      await t.say('ऊपर "Find a screen" में किसी भी screen का नाम type करके सीधे वहाँ जा सकते हैं।', () => t.highlight(t.page.getByPlaceholder('Find a screen')));
    },
  },

  // -------------------------------------------------------------- 2. MASTERS
  {
    id: '02-masters', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Step 1 · Masters');
      await t.say('पहला step है Masters. यहाँ वह data रहता है जो बार-बार काम आता है।');
      await t.say('Buyers में हमारे सारे खरीदार हैं, उनका देश, पता और currency के साथ।', () => t.nav('Masters', 'Buyers'));
      await t.say('Vendors में कपड़ा, accessories, dyeing और printing वाले सप्लायर हैं।', () => t.nav('Masters', 'Vendors'));
      await t.say('Employees में स्टाफ़ और उनका department है।', () => t.nav('Masters', 'Employees'));
      await t.say('Styles & Materials सबसे ज़रूरी master है। हर style का Bill of Material यहीं बनता है।', () => t.nav('Masters', 'Styles & Materials'));
      await t.say('चलिए Tote Bag वाला style खोलते हैं।', () => t.click(t.page.getByText('TB-0910-012').first()));
      await t.say('यहाँ लिखा है कि एक piece में कितना कपड़ा और कितने handles लगते हैं, और कितना wastage माना जाता है। Order की material requirement इसी से अपने-आप निकलती है।',
        () => t.scroll(350));
      await t.say('Dropdown Lists में colour, size, currency जैसी सारी dropdown values रखी जाती हैं।', () => t.nav('Masters', 'Dropdown Lists'));
      await t.say('और Excess Rules में तय होता है कि किस चीज़ में कितना extra, यानी excess, allowed है।', () => t.nav('Masters', 'Excess Rules'));
    },
  },

  // --------------------------------------------------------- 3. BUYER ORDER
  {
    id: '03-order', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Step 2 · Buyer Order');
      await t.say('अब असली काम शुरू करते हैं। Orders में Buyer Orders खोलिए।', () => t.nav('Orders', 'Buyer Orders'));
      await t.say('नया order बनाने के लिए "New order" दबाइए।', () => t.btn('New order'));
      await t.say('Order number system खुद देगा। Buyer चुनिए, हम Urban Tote चुन रहे हैं।', () => t.pick('buyerId', 'Urban'));
      await t.say('देखिए, Bill To, Currency और Ship Mode buyer master से अपने-आप भर गए।', () => t.highlight('#billTo', 1500));
      await t.say('अब Style चुनिए। सिर्फ़ इसी buyer के styles दिखते हैं।', () => t.pick('styleId', 'TB-0910'));
      await t.say('Order quantity डालिए, एक हज़ार pieces।', () => t.type('#orderQty', '1000'));
      await t.say('Colour और Size चुनिए।', async () => { await t.pick('colorCode', 'Navy Blue'); await t.pick('sizeGroup', 'Medium'); });
      await t.say('Buyer की delivery date डालिए।', () => t.fill('#deliveryDate', '2026-12-15'));
      await t.say('अगर buyer ज़्यादा quantity की छूट दे, तो Excess % भरें, उसके लिए Director की approval लगेगी। अभी हम इसे खाली छोड़ते हैं।', () => t.highlight('#excessPct'));
      await t.say('"Create order" दबाइए।', () => t.btn('Create order'));
      await t.say('Order बन गया। नीचे Material requirement देखिए: Style BOM से system ने खुद हिसाब लगा दिया कि कितना कपड़ा और कितने handles चाहिए।',
        async () => { await t.page.waitForURL(/\/orders\/.+/); await t.scroll(380); });
      await t.say('यहाँ buyer की measurement sheet भी attach कर सकते हैं, और नीचे पूरा audit trail दिखता है।', () => t.scroll(450));
    },
  },

  // ------------------------------------------------------------ 4. PLANNING
  {
    id: '04-planning', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Step 3 · Planning');
      await t.say('अगला step है Planning. Orders में Planning खोलिए।', () => t.nav('Orders', 'Planning'));
      await t.say('यहाँ दो तरह की planning है: Production यानी कितने pieces कब काटने हैं, और Procurement यानी क्या खरीदना है। Production Planning खोलते हैं।',
        () => t.click(t.page.getByText('Production Planning').first()));
      await t.say('"New plan" दबाइए।', () => t.btn('New plan'));
      await t.say('Order चुनिए। Style, department और pieces अपने-आप भर जाते हैं।', () => t.pick('pl-order', 'SO-00001'));
      await t.say('Container number डालिए।', () => t.type('#pl-container', 'CONT-01'));
      await t.say('नीचे allotment lines में तारीख के हिसाब से pieces बाँट सकते हैं। Plan order quantity से ज़्यादा नहीं हो सकता।', () => t.highlight(t.modal().getByRole('button', { name: 'Add line' })));
      await t.say('"Create plan" दबाइए।', () => t.btn('Create plan'));
      await t.say('Plan Draft में बना है। इसे Director के पास भेजने के लिए "Submit for approval" दबाइए।',
        async () => { await t.page.waitForURL(/\/planning\/.+/); await t.btn('Submit for approval'); });
      await t.say('एक छोटा सा remark लिखिए और Submit कीजिए।', () => t.dialog('Submit', 'Plan ready for cutting'));
      await t.say('अब plan की status "Pending approval" है। आगे का फ़ैसला Director का है।', () => t.highlight(t.page.getByText(/Pending approval/i).first()));
    },
  },

  // --------------------------------------------------- 5. DIRECTOR APPROVES
  {
    id: '05-approve-plan', as: 'admin',
    async run(t) {
      await t.go('/'); t.ready();
      await t.tag('Director Approval');
      await t.say('इस system में जो document बनाता है, वह खुद उसे approve नहीं कर सकता। इसे maker-checker कहते हैं।');
      await t.say('इसलिए अब logout करके Director, दिनेश सर, के account से login करते हैं।', async () => { await t.logout(); await t.login('dinesh'); });
      await t.say('Dashboard के नीचे Approvals खोलिए, और "Awaiting Decision" चुनिए।', async () => {
        await t.nav('Dashboard', 'Approvals'); await t.click(t.page.getByText('Awaiting Decision').first());
      });
      await t.say('यहाँ हर module का वो काम दिखता है जो approval का इंतज़ार कर रहा है। हमारा plan यहाँ है।', () => t.click(firstRow(t)));
      await t.say('Plan की सारी details देखिए, और "Approve" दबाइए।', () => t.btn('Approve'));
      await t.say('Remark लिखकर confirm कीजिए।', () => t.dialog('Approve', 'Approved'));
      await t.say('Plan approve हो गया। अब इस order के लिए खरीदारी शुरू हो सकती है।', () => t.highlight(t.page.getByText(/Approved/).first()));
    },
  },
];
