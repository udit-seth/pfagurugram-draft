/* People For Animals Gurugram — Configuration & Initial Residents Data */

const DEFAULT_CLOUD_SYNC_URL = 'https://pfa-gurgaon-sanctuary-default-rtdb.asia-southeast1.firebasedatabase.app/pfa_gurugram_v2.json';
    const LEGACY_CLOUD_SYNC_URL = 'https://pfa-gurgaon-sanctuary-default-rtdb.asia-southeast1.firebasedatabase.app/pfa_gurgaon.json';

    const PFA_RESIDENTS = [
      {
        id: 'shakti',
        name: 'Shakti',
        gender: 'Male',
        species: 'DOG',
        condition: 'Medical Condition - Severe Facial Trauma Survivor',
        rescuedFrom: 'Gurugram Highway Sector',
        careCategory: 'trauma',
        dailyAmount: 500,
        monthlyAmount: 3000,
        annualAmount: 36000,
        breakdown: 'Nutrition Rs 1,500/mo · Ongoing treatment & supplements Rs 1,100/mo · Hygiene & care Rs 400/mo',
        image: 'assets/images/shakti.jpg',
        story: 'A courageous survivor who recovered completely from severe facial trauma. Proudly wears his signature green bowtie and greets every caregiver with boundless love.',
        isCustom: false
      },
      {
        id: 'barfi',
        name: 'Barfi',
        gender: 'Female',
        species: 'DOG',
        condition: 'Disability - Blind',
        rescuedFrom: 'Sector 56 Market, Gurugram',
        careCategory: 'disability',
        dailyAmount: 300,
        monthlyAmount: 3000,
        annualAmount: 36000,
        breakdown: 'Nutrition Rs 1,500/mo · Routine & blind-safe care Rs 1,000/mo · Emergency reserve Rs 500/mo',
        image: 'assets/images/barfi.jpg',
        story: 'Soulful and deeply gentle, Barfi is blind and relies on our quiet care paddock. Rescued after severe exhaustion, she loves sitting peacefully beside caregivers and soaking in affection.',
        isCustom: false
      },
      {
        id: 'bhola',
        name: 'Bhola',
        gender: 'Male',
        species: 'DOG',
        condition: 'Disability - Blind & Road Trauma Survivor',
        rescuedFrom: 'Sohna Road, Gurugram',
        careCategory: 'disability',
        dailyAmount: 300,
        monthlyAmount: 3000,
        annualAmount: 36000,
        breakdown: 'Soft meals Rs 1,500/mo · Joint therapy & senior meds Rs 1,000/mo · Quiet paddock care Rs 500/mo',
        image: 'assets/images/bhola.jpg',
        story: 'Blessed with a gentle spirit, Bhola is blind and survived severe road trauma. He loves relaxing in the shade and enjoying calm belly rubs from volunteers.',
        isCustom: false
      },
      {
        id: 'ginnie',
        name: 'Ginnie',
        gender: 'Female',
        species: 'DOG',
        condition: 'Medical Condition - Preventive & Paddock Care',
        rescuedFrom: 'Golf Course Extension Road, Gurugram',
        careCategory: 'ongoing',
        dailyAmount: 100,
        monthlyAmount: 3000,
        annualAmount: 36000,
        breakdown: 'Balanced nutrition Rs 1,500/mo · Preventive & hygiene care Rs 1,000/mo · Emergency reserve Rs 500/mo',
        image: 'assets/images/ginnie.jpg',
        story: 'Spirited and affectionate, Ginnie loves roaming safely through our leafy hospital paddock and bonding with Sunday walking volunteers.',
        isCustom: false
      },
      {
        id: 'tommy',
        name: 'Tommy',
        gender: 'Male',
        species: 'DOG',
        condition: 'Medical Condition - Senior Care & Rehabilitation',
        rescuedFrom: 'Gurugram District',
        careCategory: 'ongoing',
        dailyAmount: 300,
        monthlyAmount: 3000,
        annualAmount: 36000,
        breakdown: 'Senior nutrition Rs 1,500/mo · Physical rehab & meds Rs 1,000/mo · Comfort bedding Rs 500/mo',
        image: 'assets/images/tommy.jpg',
        story: 'A dignified senior with a distinguished salt-and-pepper muzzle who enjoys peaceful afternoon naps and gentle care in our hospital.',
        isCustom: false
      },
      {
        id: 'tuffy',
        name: 'Tuffy',
        gender: 'Male',
        species: 'DOG',
        condition: 'Medical Condition - Ear Trauma Recovery',
        rescuedFrom: 'Gurugram Trauma Rescue',
        careCategory: 'trauma',
        dailyAmount: 500,
        monthlyAmount: 3000,
        annualAmount: 36000,
        breakdown: 'High-protein meals Rs 1,500/mo · Ear dressing & antibiotics Rs 1,100/mo · Hygiene Rs 400/mo',
        image: 'assets/images/tuffy.jpg',
        story: 'Resilient and sweet-natured, Tuffy wore his recovery cone with patient courage and has healed smoothly under our doctors\' care.',
        isCustom: false
      },
      {
        id: 'kaju',
        name: 'Kaju',
        gender: 'Female',
        species: 'CAT',
        condition: 'Medical Condition - Orphaned Stray Rehabilitation',
        rescuedFrom: 'Gurugram',
        careCategory: 'ongoing',
        dailyAmount: 300,
        monthlyAmount: 2000,
        annualAmount: 24000,
        breakdown: 'Nutrition Rs 800/mo · Hygiene & litter Rs 400/mo · Vet care & supplements Rs 800/mo',
        image: 'assets/images/kaju.jpg',
        story: 'With striking green eyes and leopard-like spots, Kaju was rescued as an orphaned stray and now thrives peacefully in our sunlit Feline Haven.',
        isCustom: false
      },
      {
        id: 'gudiya',
        name: 'Gudiya',
        gender: 'Female',
        species: 'CAT',
        condition: 'Medical Condition - Feline Haven Care',
        rescuedFrom: 'Gurugram',
        careCategory: 'ongoing',
        dailyAmount: 300,
        monthlyAmount: 2000,
        annualAmount: 24000,
        breakdown: 'Nutrition Rs 800/mo · Hygiene & litter Rs 400/mo · Vet care & supplements Rs 800/mo',
        image: 'assets/images/gudiya.jpg',
        story: 'An affectionate little soul who bounds over to greet every visitor and reaches out with gentle paws for ear scratches.',
        isCustom: false
      },
      {
        id: 'nandini',
        name: 'Nandini',
        gender: 'Female',
        species: 'COW',
        condition: 'Disability - Blind',
        rescuedFrom: 'Gurugram',
        careCategory: 'disability',
        dailyAmount: 167,
        monthlyAmount: 5000,
        annualAmount: 60000,
        breakdown: 'Fresh green chari & fodder Rs 3,000/mo · Vet & preventive care Rs 1,000/mo · Bedding & reserve Rs 1,000/mo',
        image: 'assets/images/nandini.jpg',
        story: 'Maternal and serene, Nandini is blind and lives safely protected in our Gaushala. She enjoys daily fresh green chari and morning jaggery treats.',
        isCustom: false
      },
      {
        id: 'madhuri',
        name: 'Madhuri',
        gender: 'Female',
        species: 'COW',
        condition: 'Medical Condition - Abandoned & Rehabilitated',
        rescuedFrom: 'Gurugram',
        careCategory: 'ongoing',
        dailyAmount: 167,
        monthlyAmount: 5000,
        annualAmount: 60000,
        breakdown: 'Fresh green chari & fodder Rs 3,000/mo · Vet & preventive care Rs 1,000/mo · Bedding & reserve Rs 1,000/mo',
        image: 'assets/images/madhuri.jpg',
        story: 'A peaceful white cow who survived abandonment and now lives safely with automated water troughs and attentive veterinary care.',
        isCustom: false
      }
    ];

    let state = {
      activeTab: 'home',
      speciesFilter: 'all',
      careFilter: 'all',
      searchQuery: '',
      selectedPlanAmount: 3000,
      selectedPlanLabel: 'Monthly Sponsorship',
      pendingAdminAnimalImage: '',
      pendingSponsorReceipt: null,
      selectedModalQrId: 'domestic',
      adminAuth: {
        unlocked: false,
        passwordHash: '',
        recoveryEmail: '',
        recoveryPhone: '+91 9818838628',
        emailjsServiceId: '',
        emailjsTemplateId: '',
        emailjsPublicKey: '',
        otpHash: '',
        otpExpiresAt: 0
      },
      residents: JSON.parse(JSON.stringify(PFA_RESIDENTS)),
      sponsorships: [],
      inquiries: [],
      milaapStats: {
        raised: 38500,
        goal: 100000,
        supporterCount: 14,
        supporters: [
          {
            name: 'Ananya Mehra',
            city: 'Gurugram',
            amount: 3000,
            animal: 'Barfi',
            message: 'Sending endless love and warm meals to sweet Barfi. Thank you PFA Gurugram for giving her a safe home!',
            date: '02 Dec 2026'
          },
          {
            name: 'Rohan Kapoor',
            city: 'New Delhi',
            amount: 5000,
            animal: 'Nandini',
            message: 'For Nandini and her daily green chari & morning jaggery treats at the Gaushala.',
            date: '01 Dec 2026'
          },
          {
            name: 'Priya Nair',
            city: 'Bengaluru',
            amount: 3000,
            animal: 'Shakti',
            message: 'Shakti in his green bowtie melted my heart! So proud to be his virtual parent this month.',
            date: '30 Nov 2026'
          },
          {
            name: 'Siddharth Verma',
            city: 'Noida',
            amount: 2000,
            animal: 'Kaju',
            message: 'Wishing little Kaju sunny afternoons and cozy naps in Feline Haven.',
            date: '29 Nov 2026'
          },
          {
            name: 'Meera & Kabir Singh',
            city: 'Gurugram',
            amount: 3000,
            animal: 'Bhola',
            message: 'For gentle Bhola—may he always have peaceful shade, soft meals, and lots of belly rubs.',
            date: '28 Nov 2026'
          }
        ],
        lastSyncedAt: 0
      },
      paymentConfig: {
        milaapUrl: 'https://m-lp.co/peoplefo-81?utm_medium=campaign_page_share&utm_source=copy',
        note: 'Click the official Milaap link below to complete your sponsorship payment (includes 80G tax exemption receipt sent directly by Milaap), then attach your payment screenshot below.',
        showOptionalQrs: false,
        qrs: [
          { id: 'domestic', label: 'Domestic QR', category: 'Domestic', imageDataUrl: '' },
          { id: 'international', label: 'International QR', category: 'International', imageDataUrl: '' }
        ]
      }
    };
