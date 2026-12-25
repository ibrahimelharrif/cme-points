/* ---------------- icons ---------------- */
const I = {
  home:'M4 10.6 12 4l8 6.6M6.4 9.4V20h11.2V9.4',
  grid:'M4 4.5h6v6H4zM14 4.5h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  doc:'M6.5 3.5h7l4 4v13h-11zM13.5 3.5v4h4M9.5 12h5M9.5 15.5h5',
  award:'M12 4a4.6 4.6 0 1 0 0 9.2A4.6 4.6 0 0 0 12 4zM8.6 12.4 7 20.5l5-2.6 5 2.6-1.6-8.1',
  bell:'M18 9a6 6 0 1 0-12 0c0 4.4-1.8 5.6-1.8 5.6h15.6S18 13.4 18 9M10.2 19a2.1 2.1 0 0 0 3.6 0',
  chev:'M14.5 6 8.5 12l6 6',
  check:'M4.5 12.6 9.4 17.4 19.5 6.6',
  plus:'M12 5.5v13M5.5 12h13',
  clock:'M12 7.6V12l3 1.9M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
  alert:'M12 4.2 3.4 19.8h17.2zM12 9.6v4.2M12 17.2h.01',
  search:'M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20 20l-4.4-4.4',
  target:'M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4.5 20c0-3.8 3.4-5.8 7.5-5.8s7.5 2 7.5 5.8',
  trend:'M4 16.5 9.2 11l3.3 3.2L20 7M20 7h-4.6M20 7v4.4',
  cal:'M4.8 6.6h14.4v13.2H4.8zM8.4 3.8v4M15.6 3.8v4M4.8 10.6h14.4',
  pin:'M12 4.6a5.4 5.4 0 0 1 5.4 5.4c0 3.6-5.4 9.4-5.4 9.4S6.6 13.6 6.6 10A5.4 5.4 0 0 1 12 4.6zM12 8.3a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z',
  flame:'M12 4.2c2.7 3 4.7 4.9 4.7 7.5a4.7 4.7 0 0 1-9.4 0c0-1.5.6-2.6 1.7-3.6.2 1.4.8 2.2 1.8 2.6-.4-2.2.2-4.4 1.2-6.5z',
  image:'M4.4 5.4h15.2v13.2H4.4zM4.4 15.2l4.3-4 3.4 3.2 3-2.8 4.5 4.2M15.6 9.4h.01'
};
const svg = (d, s=20) => '<svg class="ico" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const sic = (n, s=18) => '<svg class="sico" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" aria-hidden="true"><use href="#s-'+n+'"/></svg>';

/* ---------------- data (rules from ehc.gov.eg) ---------------- */
const CATS = {
  group:{ label:'تعليم جماعي', color:'#0D9488' },
  self:{ label:'تعلم ذاتي', color:'#06B6D4' },
  assessment:{ label:'تقويم', color:'#ff7a66' }
};

/* feed filters name the activity type only; local/international and online/offline
   are chosen by whoever adds the activity, not baked into the type */
const ACT_TYPES = [
  { key:'conf',     label:'مؤتمرات' },
  { key:'research', label:'مشاركة في بحث' },
  { key:'course',   label:'محاضرات أو دورات' }
];

/* governorate filter: only governorates that actually have something in the list */
const GOV_ORDER = ['القاهرة','الجيزة','القليوبية','الإسكندرية','الدقهلية','الغربية','الشرقية','المنوفية','البحيرة','أسيوط','المنيا','سوهاج','البحر الأحمر'];
const govOptions = (sel, list) => {
  const present = GOV_ORDER.filter(g => list.some(x => x.gov === g));
  const t = (x) => (typeof LANG !== 'undefined' && LANG === 'en' && typeof EN !== 'undefined' && EN[x]) ? EN[x] : x;
  return '<option value="all"' + (sel === 'all' ? ' selected' : '') + '>' + t('كل المحافظات') + '</option>' +
    present.map(g => '<option value="' + g + '"' + (sel === g ? ' selected' : '') + '>' + t(g) + '</option>').join('');
};

/* EHC CPD rules, encoded from the council's own pages (ehc.gov.eg/ar/).
   Every number here traces to its specialty page; nothing is filled in. */
const EHC = {
  medicine: {
    name:'الطب البشري', url:'https://www.ehc.gov.eg/ar/rules-professional-development-activities?spec=1',
    read:'13 ديسمبر 2026',
    total:250, cycle:'5 سنين، ونشاط في 3 سنين على الأقل', unit:'points',
    groups:[
      { key:'group', label:'تعليم جماعي', rows:[
        ['مؤتمر دولي','2 نقطة لكل ساعة','حد أقصى 30'],
        ['مؤتمر محلي متخصص','1 نقطة لكل ساعة','حد أقصى 20'],
        ['مؤتمر محلي غير متخصص','0.5 نقطة لكل ساعة','حد أقصى 15'],
        ['ورشة عمل دولية','1 نقطة لكل ساعة','حد أقصى 20'],
        ['ورشة عمل محلية','0.5 نقطة لكل ساعة','حد أقصى 15'],
        ['متحدث في جلسة','ضعف نقاط الجلسة','حد أقصى 10 إضافية لكل مؤتمر']
      ]},
      { key:'self', label:'تعلم ذاتي', rows:[
        ['برنامج تدريب تابع لشهادة الماجستير أو الدكتوراه أو البورد أو الزمالة','50 نقطة في السنة الدراسية','بشهادة CCST'],
        ['قراءة مهنية موجّهة على المواقع المعتمدة بالساعات التدريبية','8 نقاط','لكل نشاط'],
        ['نشر دولي','25 نقطة','لكل بحث'],
        ['نشر محلي','10 نقاط','لكل بحث'],
        ['مراجعة دولية','10 نقاط','لكل مراجعة'],
        ['مراجعة محلية','5 نقاط','لكل مراجعة'],
        ['المشاركة في تأليف كتاب علمي','5 نقاط','لكل مشاركة']
      ]},
      { key:'assessment', label:'تقييم', rows:[
        ['الاشتراك في الامتحانات الأكاديمية للبرامج المعتمدة','2 نقطة لكل ساعة','—'],
        ['أنشطة التقويم الذاتي والجودة والاعتماد','2 نقطة لكل ساعة','—']
      ]}
    ],
    notes:[
      'الويبينار مبيزيدش عن 50% من النقاط المحتسبة، و75% للعاملين في محافظات نائية.',
      'صفحة المجلس بتقول 250 نقطة في شرط التجديد، وفي تعريف عدم الالتزام بتقول 250 ساعة. الوحدتين مش واحدة ومش بنحوّل بينهم.',
      'قيم القراءة الموجّهة مش واضحة في صفحة المجلس (خلايا الجدول مش متظبطة)، فمش معروضة هنا لحد ما تراجع من الـPDF.'
    ]
  },
  dentistry: {
    name:'طب الأسنان', url:'https://www.ehc.gov.eg/ar/rules-and-standards-for-continuing-professional-development-activities-for-dental?spec=2',
    read:'13 ديسمبر 2026',
    total:250, cycle:'5 سنين، ونشاط في 3 سنين على الأقل', unit:'points',
    groups:[
      { key:'group', label:'تعليم جماعي', rows:[
        ['مؤتمر دولي أو محلي','1 نقطة لكل ساعة','أقصى 25'],
        ['ورشة دولية','1 نقطة لكل ساعة','أقصى 15'],
        ['ورشة محلية','0.5 نقطة لكل ساعة','أقصى 10'],
        ['متحدث في جلسة','ضعف نقاط الجلسة','أقصى 10 إضافية']
      ]},
      { key:'self', label:'تعلم ذاتي', rows:[
        ['ماجستير أو دكتوراه أو بورد أو زمالة أو دبلومة عليا معتمدة','60 لكل عام دراسي','لكل عام'],
        ['زيارة أو إقامة أو ملازمة إكلينيكية','20 لكل شهر','أقصى 60 في السنة'],
        ['تعلم إلكتروني','8 نقاط','لكل نشاط'],
        ['نشر بحث دولي','25 نقطة','لكل بحث'],
        ['نشر بحث محلي','10 نقاط','لكل بحث'],
        ['تحكيم دولي','10 نقاط','لكل تحكيم'],
        ['تحكيم محلي','5 نقاط','لكل تحكيم'],
        ['فصل في كتاب','5 نقاط','لكل فصل']
      ]},
      { key:'assessment', label:'تقييم', rows:[
        ['امتحانات','2 نقطة لكل ساعة','أقصى 20 ساعة'],
        ['جودة وتقييم ذاتي','2 نقطة لكل ساعة','أقصى 20 ساعة']
      ]}
    ],
    notes:[
      'شرط التنوع مش حاسم في الصفحة: شرط التجديد بيقول نوعين مختلفين من النشاط، وتعريف عدم الالتزام في نفس الصفحة بيقول 3 أنواع. معروض كده مش رقم واحد.',
      'قيم القراءة الموجّهة مش واضحة في الصفحة، فمش معروضة.'
    ]
  },
  pharmacy: {
    name:'الصيدلة', url:'https://www.ehc.gov.eg/ar/rules-and-standards-for-continuing-professional-development-activities-of-pharmacy?spec=3',
    read:'13 ديسمبر 2026',
    total:200, cycle:'5 سنين، ونشاط في 3 سنين على الأقل', unit:'points',
    groups:[
      { key:'group', label:'تعليم جماعي', rows:[
        ['مؤتمر متخصص','2 نقطة لكل ساعة','أقصى 20'],
        ['مؤتمر غير متخصص','1 نقطة لكل ساعة','أقصى 10'],
        ['دورات وورش عمل (حضوري أو عن بعد أو منصات إلكترونية)','2 نقطة لكل ساعة','أقصى 20'],
        ['محاضرات وندوات','2 نقطة لكل ساعة','أقصى 10'],
        ['متحدث أو مدرب','ضعف النقاط','أقصى 10 للمتحدث، 40 للمدرب في الدورات، 15 في المحاضرات']
      ]},
      { key:'self', label:'تعلم ذاتي', rows:[
        ['دكتوراه أو ماجستير','50 لكل عام دراسي','أقصى 3 أعوام'],
        ['دبلومة أو ماجستير مهني أو دكتوراه مهنية أو بورد','40 لكل عام دراسي','أقصى عامين'],
        ['نشر بحث في مجلة دولية','30 نقطة','لكل بحث'],
        ['نشر بحث محلي','15 نقطة','لكل بحث'],
        ['تأليف أو مشاركة في كتاب علمي','30 نقطة','لكل كتاب']
      ]},
      { key:'assessment', label:'تقييم', rows:[
        ['امتحانات مهنية معتمدة من المجلس','10 نقاط','أقصى 30 في السنة'],
        ['نشاط جودة وتقييم في مكان العمل','10 نقاط','في السنة'],
        ['أحداث جهات الجودة والاعتماد (EDA، GAHAR، NFSA، UPA، NAQAAE)','10 نقاط','لكل حدث']
      ]}
    ],
    notes:[]
  },
  veterinary: {
    name:'الطب البيطري', url:'https://www.ehc.gov.eg/ar/rules-and-standards-for-continuing-professional-development-activities-of-veterinary?spec=4',
    read:'13 ديسمبر 2026',
    total:250, cycle:'5 سنين، ونشاط في 3 سنين على الأقل', unit:'points',
    groups:[
      { key:'group', label:'تعليم جماعي', rows:[
        ['مؤتمر دولي','2 نقطة لكل ساعة','أقصى 30'],
        ['مؤتمر محلي متخصص','1.5 نقطة لكل ساعة','أقصى 20'],
        ['مؤتمر محلي غير متخصص','1 نقطة لكل ساعة','أقصى 15'],
        ['دورة أو ورشة دولية','1 نقطة لكل ساعة','أقصى 20'],
        ['دورة أو ورشة محلية','0.5 نقطة لكل ساعة','أقصى 15'],
        ['ندوات علمية','0.5 نقطة لكل ساعة','أقصى 5 في السنة']
      ]},
      { key:'self', label:'تعلم ذاتي', rows:[
        ['برنامج معتمد بتقرير إتمام','50 لكل عام دراسي','لكل عام'],
        ['قراءة موجّهة: كتاب أو دليل من المجلس','5 نقاط','أقصى 5 في السنة'],
        ['قراءة موجّهة: فصل في كتاب','2 نقطة','داخل حد أقصى 5 في السنة'],
        ['قراءة موجّهة: عدد دورية','1 نقطة','داخل حد أقصى 5 في السنة'],
        ['قراءة موجّهة: مقال','1 نقطة','داخل حد أقصى 5 في السنة'],
        ['نشر بحث دولي','25 نقطة','لكل بحث'],
        ['نشر بحث محلي','10 نقاط','لكل بحث'],
        ['تحكيم دولي','10 نقاط','لكل تحكيم'],
        ['تحكيم محلي','5 نقاط','لكل تحكيم'],
        ['فصل في كتاب','5 نقاط','لكل فصل']
      ]},
      { key:'assessment', label:'تقييم', rows:[
        ['تقييم معرفي لبرنامج معتمد','2 نقطة لكل ساعة','أقصى 5'],
        ['تقييم ذاتي ومراجعة وجودة','2 نقطة لكل ساعة','أقصى 5']
      ]}
    ],
    notes:['الويبينار مبيزيدش عن 50% من النقاط المحتسبة، و75% للعاملين في محافظات نائية.']
  },
  nursing: {
    name:'التمريض', url:'https://www.ehc.gov.eg/ar/rules-and-standards-for-continuing-professional-development-activities-of-nursing?spec=5',
    read:'13 ديسمبر 2026',
    total:200, cycle:'5 سنين، ونشاط في 3 سنين على الأقل', unit:'perActivity',
    groups:[
      { key:'all', label:'النشاطات ونقاطها', rows:[
        ['دورة تمريض تخصصية في مكان العمل','15 لكل دورة','3 أيام على الأقل'],
        ['مؤتمر تمريض دولي','2 نقطة لكل ساعة','أقصى 25'],
        ['مؤتمر طبي دولي فيه جلسة تمريض','1 نقطة لكل ساعة','أقصى 15'],
        ['مؤتمر تمريض محلي','1 نقطة لكل ساعة','أقصى 15'],
        ['مؤتمر طبي محلي فيه جلسة تمريض','0.5 نقطة لكل ساعة','أقصى 10'],
        ['يوم علمي','5 نقاط','لكل يوم'],
        ['محاضرة أو ندوة','5 نقاط','لكل واحدة'],
        ['ورشة دولية','1 نقطة لكل ساعة','أقصى 20'],
        ['ورشة محلية','0.5 نقطة لكل ساعة','أقصى 15'],
        ['دورة إلكترونية أو ويبينار','3 نقاط','أقصى 15 في الدورة'],
        ['متحدث','10 نقاط إضافية','لكل نشاط'],
        ['عضوية لجنة مهنية أو جودة','3 نقاط','أقصى 2'],
        ['الكورسات الإلزامية الستة','5 نقاط','لكل كورس'],
        ['تدريب أو إشراف على هيئة التمريض','5 نقاط','أقصى 2'],
        ['تنظيم مؤتمر','5 نقاط','أقصى 3'],
        ['كورسات مهارات حياتية','3 نقاط','أقصى 3'],
        ['كتاب أو دليل','15 نقطة','لكل إصدار'],
        ['بروتوكول رعاية','10 نقاط','لكل بروتوكول'],
        ['بحث: جمع بيانات','5 نقاط','لكل بحث'],
        ['بحث: باحث','15 نقطة','لكل بحث'],
        ['مبادرات وقوافل وطنية','5 نقاط','أقصى 20'],
        ['قراءة دليل من المجلس','1 نقطة','أقصى 5 في السنة'],
        ['تسجيل برنامج دراسات عليا أو مهني','40 نقطة','لكل عام دراسي']
      ]}
    ],
    notes:[
      'النقاط في التمريض لكل نشاط مش لكل ساعة — الصفحة بتقول كده صريح.',
      'لازم النشاطات تغطي المعايير الثمانية للتمريض، مش فئة واحدة متكررة.'
    ]
  },
  physiotherapy: {
    name:'العلاج الطبيعي', url:'https://www.ehc.gov.eg/ar/rules-and-standards-for-continuing-professional-development-activities-of-physiotherapy?spec=6',
    read:'13 ديسمبر 2026',
    total:0, cycle:'', unit:'points', groups:[], notes:[],
    unpublished:true,
    state:'القواعد لسه مش منشورة — الصفحة موجودة على موقع المجلس بس من غير نص ولا جداول.'
  }
};

/* shared across specialties */
const EHC_SHARED = {
  notCounted:[
    'نشاط اتقدم للاعتماد أثناءه أو بعده',
    'متحدث مش في التخصص',
    'برامج تحضير للامتحانات',
    'الاجتماعات الصباحية والمرور على الأقسام',
    'الاجتماعات الداخلية للأقسام',
    'جلسات التوعية المجتمعية',
    'القوافل الطبية للصيدلة',
    'الجلسات الترويجية المدعومة'
  ],
  certificate:[
    'اسم المتدرب واسم الجهة',
    'اسم البرنامج وتاريخه ووقته ومكانه',
    'النقاط المعتمدة',
    'توقيع مسؤول النشاط والمشرف العلمي',
    'تواريخ سريان الاعتماد',
    'شعار المجلس ورقم الاعتماد'
  ],
  providers:[
    'اعتماد الجهة 4 سنين، والتجديد بيتقدم قبل الانتهاء بـ 6 شهور على الأقل',
    'اعتماد المدرب 4 سنين',
    'مستندات النشاط توصل المجلس خلال 30 يوم',
    'السجلات بتتحفظ 4 سنين'
  ],
  silent:[
    'مفيش تاريخ سريان أو رقم إصدار على أي صفحة، فمفيش تاريخ بننسبه للقاعدة.',
    'مفيش أي نص عن الإبلاغ لوزارة الصحة أو عن قبول تصدير المنصات الخارجية، والتطبيق مش بيدّعي حاجة من دي.'
  ]
};


const SPECIALTIES = [
  { key:'medicine', short:'طب بشري', name:'الطب البشري', total:250,
    rule:'250 نقطة في 5 سنين، ونشاط في 3 سنين على الأقل',
    activities:[
      { id:'m-int-conf', name:'مؤتمر دولي', cat:'group', unit:'hour', rate:2, cap:30, rateLabel:'2 نقطة لكل ساعة حضور', capLabel:'أقصى 30 نقطة للمؤتمر الواحد' },
      { id:'m-local-conf', name:'مؤتمر محلي متخصص', cat:'group', unit:'hour', rate:1, cap:20, rateLabel:'1 نقطة لكل ساعة', capLabel:'أقصى 20 نقطة للمؤتمر الواحد' },
      { id:'m-local-conf-2', name:'مؤتمر محلي غير متخصص', cat:'group', unit:'hour', rate:0.5, cap:15, rateLabel:'نصف نقطة لكل ساعة', capLabel:'أقصى 15 نقطة للمؤتمر الواحد' },
      { id:'m-int-ws', name:'ورشة عمل دولية', cat:'group', unit:'hour', rate:1, cap:20, rateLabel:'1 نقطة لكل ساعة', capLabel:'أقصى 20 نقطة للورشة' },
      { id:'m-local-ws', name:'ورشة عمل محلية', cat:'group', unit:'hour', rate:0.5, cap:15, rateLabel:'نصف نقطة لكل ساعة', capLabel:'أقصى 15 نقطة للورشة' },
      { id:'m-speaker', name:'المتحدث في جلسة', cat:'group', unit:'fixed', fixed:10, rateLabel:'ضعف نقاط الجلسة', capLabel:'أقصى 10 نقاط إضافية' },
      { id:'m-degree', name:'ماجستير أو دكتوراه أو بورد أو زمالة', cat:'self', unit:'fixed', fixed:50, rateLabel:'50 نقطة في السنة الدراسية', capLabel:'لكل سنة دراسية' },
      { id:'m-book', name:'قراءة كتاب طبي', cat:'self', unit:'fixed', fixed:8, rateLabel:'8 نقاط', capLabel:'بتتحسب إلكترونيًا' },
      { id:'m-guide', name:'قراءة دليل إرشادي من موقع المجلس', cat:'self', unit:'fixed', fixed:2, rateLabel:'2 نقطة', capLabel:'لكل دليل' },
      { id:'m-journal', name:'قراءة عدد دورية طبية', cat:'self', unit:'fixed', fixed:1, rateLabel:'1 نقطة', capLabel:'لكل عدد' },
      { id:'m-int-pub', name:'نشر دولي', cat:'self', unit:'fixed', fixed:25, rateLabel:'25 نقطة', capLabel:'لكل بحث' },
      { id:'m-local-pub', name:'نشر محلي', cat:'self', unit:'fixed', fixed:10, rateLabel:'10 نقاط', capLabel:'لكل بحث' },
      { id:'m-cog', name:'التقويم المعرفي', cat:'assessment', unit:'hour', rate:2, rateLabel:'2 نقطة لكل ساعة', capLabel:'الصفحة مش بتذكر حد أقصى' },
      { id:'m-self-assess', name:'التقويم الذاتي والجودة والاعتماد', cat:'assessment', unit:'hour', rate:2, rateLabel:'2 نقطة لكل ساعة', capLabel:'الصفحة مش بتذكر حد أقصى' }
    ]},
  { key:'pharmacy', short:'صيدلة', name:'الصيدلة', total:200,
    rule:'200 نقطة في 5 أعوام، ونشاط في 3 أعوام على الأقل',
    activities:[
      { id:'p-conf', name:'مؤتمر متخصص، حضور فعلي أو افتراضي', cat:'group', unit:'hour', rate:2, cap:20, rateLabel:'2 نقطة لكل ساعة', capLabel:'أقصى 20 نقطة للمؤتمر' },
      { id:'p-course', name:'دورة تدريبية أو ورشة عمل', cat:'group', unit:'hour', rate:2, cap:20, rateLabel:'2 نقطة لكل ساعة', capLabel:'أقصى 20 نقطة للدورة' },
      { id:'p-lecture', name:'محاضرة أو ندوة', cat:'group', unit:'hour', rate:2, cap:10, rateLabel:'2 نقطة لكل ساعة', capLabel:'أقصى 10 نقاط' },
      { id:'p-trainer', name:'المدرب في دورة أو ورشة', cat:'group', unit:'fixed', fixed:40, rateLabel:'ضعف نقاط الساعة الفعلية', capLabel:'أقصى 40 نقطة إضافية' },
      { id:'p-phd', name:'دكتوراه أو ماجستير في التخصص', cat:'self', unit:'fixed', fixed:50, rateLabel:'50 نقطة للعام الدراسي', capLabel:'أقصى 3 أعوام' },
      { id:'p-int-pub', name:'نشر بحث في مجلة دولية', cat:'self', unit:'fixed', fixed:30, rateLabel:'30 نقطة', capLabel:'لكل بحث' },
      { id:'p-exam', name:'المشاركة في امتحان مهني معتمد', cat:'assessment', unit:'fixed', fixed:10, cap:30, rateLabel:'10 نقاط لكل امتحان', capLabel:'أقصى 30 في العام' }
    ]},
  { key:'dentistry', short:'أسنان', name:'طب الأسنان', total:250, empty:false,
    rule:'250 نقطة في 5 سنين، ونشاط في 3 سنين على الأقل', activities:[] },
  { key:'veterinary', short:'بيطري', name:'الطب البيطري', total:250, empty:false,
    rule:'250 نقطة في 5 سنين، ونشاط في 3 سنين على الأقل', activities:[] },
  { key:'nursing', short:'تمريض', name:'التمريض', total:200, empty:false,
    rule:'200 نقطة في 5 سنين، والنشاطات لازم تغطي المعايير الثمانية', activities:[] },
  { key:'physiotherapy', short:'علاج طبيعي', name:'العلاج الطبيعي', total:0, empty:true,
    rule:'القواعد لسه مش منشورة', activities:[] }
];

const state = {
  view:'home',
  spec:(function(){ try{ var a = (typeof sessionAccount === 'function') ? sessionAccount() : null; if (a && a.spec) return a.spec; var ss = JSON.parse(localStorage.getItem('cme.session') || 'null'); if (ss && ss.spec) return ss.spec; }catch(e){} return 'medicine'; })(),
  streak:12,
  centerCat:'all',
  gov:'all',
  centerGov:'all',
  sheet:null,
  tmpImg:null,
  years:[{y:2022,p:12},{y:2023,p:34},{y:2024,p:41},{y:2025,p:10},{y:2026,p:0}],
  summary:'',
  skills:[],
  exp:[
    { id:'e1', role:'طبيب مقيم، القلب والأوعية', org:'مستشفى طنطا الجامعي', from:'2022', to:'الآن' },
    { id:'e2', role:'طبيب امتياز', org:'مستشفيات جامعة طنطا', from:'2021', to:'2022' }
  ],
  certs:[
    { id:'c1', group:'points', vstate:'approved', type:'مؤتمر دولي', title:'مؤتمر الجمعية المصرية للقلب', provider:'الجمعية المصرية للقلب', date:'مارس 2025', points:24, status:'recorded', desc:'حضور 12 ساعة في المؤتمر السنوي، منها جلستان عن قصور القلب. النقاط اتقصّت على الحد الأقصى للمؤتمر.', spec:'medicine' },
    { id:'c2', group:'points', vstate:'approved', type:'ورشة محلية', title:'ورشة عمل محلية: أساسيات السونار', provider:'مستشفى طنطا الجامعي', date:'أغسطس 2025', points:12, status:'recorded', desc:'ورشة عملية 6 ساعات، والتقييم في آخر الورشة كان جزء من الاعتماد.', spec:'medicine' },
    { id:'c3', group:'points', vstate:'approved', type:'مؤتمر دولي', title:'مؤتمر السكر والغدد الصماء', provider:'الجمعية العربية للسكر', date:'نوفمبر 2026', points:20, status:'recorded', desc:'حضور مؤتمر 10 ساعات، والشهادة والأجندة محفوظين مع الشهادة.', spec:'medicine' },
    { id:'c4', group:'points', vstate:'approved', type:'تعلم إلكتروني', title:'دورة تدريبية أونلاين', provider:'منصة تدريب خاصة', date:'يوليو 2026', points:0, status:'recorded', reason:'مفيش بند في جدول التخصص يغطي الدورة دي', desc:'الشهادة محفوظة عندك زي أي شهادة، والنقاط صفر لأن مفيش بند في جدول المجلس يغطي النشاط ده.', spec:'medicine' } ,
    { id:'c5', group:'points', vstate:'approved', type:'نشر بحث دولي', title:'نشر بحث في مجلة القلب الأوروبية', provider:'European Heart Journal', date:'فبراير 2026', points:25, status:'recorded', desc:'بحث أصلي عن قصور القلب، منشور دولي.', spec:'medicine' },
    { id:'c6', group:'points', vstate:'pending', type:'تحكيم دولي', title:'تحكيم بحث لمجلة دولية', provider:'مجلة التخصص', date:'يناير 2026', points:10, status:'recorded', desc:'مراجعة بحث مقدم للمجلة.', spec:'medicine' },
    { id:'c7', group:'points', vstate:'rejected', type:'فصل في كتاب', title:'فصل في كتاب أمراض القلب', provider:'دار نشر علمية', date:'سبتمبر 2025', points:5, status:'recorded', desc:'فصل عن فشل القلب المزمن.', spec:'medicine' },
    { id:'c8', group:'other', vstate:'none', type:'دورة لغة', title:'دورة إنجليزي طبي - المستوى المتقدم', provider:'المجلس الثقافي البريطاني', date:'أبريل 2024', points:0, status:'other', desc:'دورة لغة، مش نشاط معتمد، ومش بتتحسب في النقاط.', spec:'medicine' },
    { id:'c9', group:'other', vstate:'none', type:'شهادة مهنية', title:'ICDL - رخصة قيادة الحاسب', provider:'وزارة الاتصالات', date:'يناير 2023', points:0, status:'other', desc:'شهادة مهارات رقمية، محفوظة في البورتفوليو بس.', spec:'medicine' }
  ],
  recent:[
    { date:'28 نوفمبر', name:'ورشة جراحة الجلد الجزئي', meta:'ورشة عمل · 3 ساعات', pts:4, cat:'group' },
    { date:'20 نوفمبر', name:'ندوة الصدفية: ما بعد البيولوجي', meta:'ندوة · 2 ساعة', pts:2, cat:'group' },
    { date:'15 نوفمبر', name:'مؤتمر أمراض الجلد السنوي', meta:'مؤتمر · 6 ساعات', pts:6, cat:'group' },
    { date:'8 نوفمبر', name:'ورشة التحمل بالليزر', meta:'ورشة عمل · 2 ساعة', pts:4, cat:'group' },
    { date:'30 أكتوبر', name:'مشاركة في بحث: سجل السكري', meta:'مشاركة في بحث', pts:25, cat:'self' }
  ],
  search:'',
  filter:'all',
  picked:'m-int-conf',
  hours:6,
  added:false
};

const spec = () => SPECIALTIES.find(s => s.key === state.spec);
const actById = (id) => spec().activities.find(a => a.id === id);
/* ---- the five-year cycle is derived from the licence issue date, never typed ---- */
function sessionAccount(){
  try{
    var sess = JSON.parse(localStorage.getItem('cme.session') || 'null');
    if (!sess || !sess.email) return null;
    var list = JSON.parse(localStorage.getItem('cme.accounts') || '[]');
    return (list || []).find(function(a){ return a && a.email === sess.email; }) || null;
  }catch(e){ return null; }
}
function licenceISO(){
  try{
    var a = sessionAccount();
    if (a && a.licence) return a.licence;
    return localStorage.getItem('cme.licence') || '';
  }catch(e){ return ''; }
}
const LICENCE = licenceISO();
function licDate(){
  const p = String(LICENCE || '').split('-').map(Number);
  if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return null;
  return new Date(p[0], p[1] - 1, p[2]);
}
function cycleSpan(){
  const d = licDate(); if (!d) return null;
  return { start: d, end: new Date(d.getFullYear() + 5, d.getMonth(), d.getDate()) };
}
function cycleYears(){
  const sp = cycleSpan(); if (!sp) return null;
  const y0 = sp.start.getFullYear();
  return [y0, y0 + 1, y0 + 2, y0 + 3, y0 + 4];
}
function cycleYearIndex(){
  const sp = cycleSpan(); if (!sp) return 0;
  const now = new Date();
  if (now < sp.start) return 1;
  const m = (now.getFullYear() - sp.start.getFullYear()) * 12 + (now.getMonth() - sp.start.getMonth());
  return Math.min(5, Math.max(1, Math.floor(m / 12) + 1));
}
const AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function fmtDate(d){ return d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
function cycleEndLabel(){ const sp = cycleSpan(); return sp ? fmtDate(sp.end) : ''; }
function renewalLabel(){ const sp = cycleSpan(); if (!sp) return ''; return fmtDate(new Date(sp.end.getFullYear(), sp.end.getMonth() - 6, sp.end.getDate())); }
const CYCLE = (function(){ const y = cycleYears(); return y ? (y[0] + ' – ' + y[4]) : ''; })();
const DAYS_LEFT = (function(){ const sp = cycleSpan(); return sp ? Math.max(0, Math.ceil((sp.end - new Date()) / 86400000)) : 0; })();
const fmt = (n) => (Math.round(n * 10) / 10).toString();

/* ---------------- helpers ---------------- */
const $ = (s) => document.querySelector(s);

/* ---------------- source-derived category model ----------------
   One cat per heading the specialty's own EHC page uses, in the page's own words and order.
   rows[] are indexes into that specialty's flattened rows above, so the numbers stay in one place
   and a row can sit in more than one cat. `absent` lists council terms that page genuinely lacks. */
const CAT_MODEL = {
  medicine: { absent:[], cats:[
    { key:'conf', label:'المؤتمرات والدورات وورش العمل', group:'group', attendable:true, rows:[0,1,2,3,4,5],
      delivery:'حضور فعلي أو افتراضي (عن بعد)، والويبينار مبيزيدش عن 50% من الساعات' },
    { key:'degree', label:'برامج الماجستير والدكتوراه والبورد والزمالة', group:'self', attendable:false, rows:[6],
      why:'برنامج تدريب تابع لشهادة معتمدة. بيتحسب لكل عام دراسي بشهادة CCST.' },
    { key:'reading', label:'القراءة المهنية الموجّهة على المواقع المعتمدة', group:'self', attendable:false, rows:[7],
      why:'قراءة على المواقع المعتمدة بالساعات التدريبية. بتتحسب إلكترونيًا.' },
    { key:'research', label:'النشر العلمي والمراجعة العلمية', group:'self', attendable:false, rows:[8,9,10,11,12],
      why:'نشر أو مراجعة أو مشاركة في تأليف كتاب. بيتحسب بعد النشر أو المراجعة.' },
    { key:'exam', label:'التقويم المعرفي', group:'assessment', attendable:false, rows:[13],
      why:'الاشتراك في الامتحانات الأكاديمية للبرامج المعتمدة.' },
    { key:'quality', label:'أنشطة التقويم الذاتي والجودة والاعتماد', group:'assessment', attendable:false, rows:[14],
      why:'الاشتراك في برامج الجودة التي تشرف عليها هيئات الاعتماد.' }
  ]},
  pharmacy: { absent:['التحكيم'], cats:[
    { key:'conf', label:'المؤتمرات العلمية', group:'group', attendable:true, rows:[0,1,4],
      delivery:'حضور فعلي أو افتراضي (عن بعد)' },
    { key:'course', label:'الدورات وورش العمل', group:'group', attendable:true, rows:[2,4],
      delivery:'حضور فعلي أو افتراضي (عن بعد) أو باستخدام المنصات الإلكترونية مثل Coursera' },
    { key:'lecture', label:'المُحاضرات والندوات', group:'group', attendable:true, rows:[3],
      delivery:'حضور فعلي أو افتراضي (عن بعد)' },
    { key:'degree', label:'برامج الماجستير والدكتوراه', group:'self', attendable:false, rows:[5],
      why:'برنامج دراسات عليا معتمد. بيتحسب لكل عام دراسي.' },
    { key:'diploma', label:'برامج الدبلوم والماجستير المهني والبورد', group:'self', attendable:false, rows:[6],
      why:'دبلومة أو ماجستير مهني أو دكتوراه مهنية أو بورد. بيتحسب لكل عام دراسي.' },
    { key:'research', label:'نشر الأبحاث في الدوريات العلمية', group:'self', attendable:false, rows:[7,8],
      why:'بحث منشور في دورية معترف بها. بيتحسب بعد النشر.' },
    { key:'book', label:'المشاركة في تأليف كتاب علمي', group:'self', attendable:false, rows:[9],
      why:'كتاب أو فصل صادر عن دار نشر معترف بها.' },
    { key:'exam', label:'الامتحانات المهنية المعتمدة', group:'assessment', attendable:false, rows:[10],
      why:'امتحان مهني معتمد من المجلس الصحي المصري.' },
    { key:'quality', label:'أنشطة ضمان الجودة في الصيدلة', group:'assessment', attendable:false, rows:[11],
      why:'نشاط تحسين خدمات الرعاية في مؤسسة علاجية أو صيدلية.' },
    { key:'accredit', label:'أنشطة هيئات ضمان الجودة والاعتماد', group:'assessment', attendable:false, rows:[12],
      why:'فاعلية تشرف عليها أو تقدمها هيئات الجودة والاعتماد.' }
  ]},
  dentistry: { absent:[], cats:[
    { key:'conf', label:'المؤتمرات والدورات وورش العمل', group:'group', attendable:true, rows:[0,1,2,3],
      delivery:'حضور فعلي أو افتراضي (عن بعد)' },
    { key:'degree', label:'برامج الماجستير والدكتوراه والبورد والزمالة', group:'self', attendable:false, rows:[4],
      why:'برنامج تدريب تابع لشهادة معتمدة. بيتحسب لكل عام دراسي بشهادة CCST.' },
    { key:'residency', label:'برامج النواب الزوار والإقامة السريرية', group:'self', attendable:false, rows:[5],
      why:'إقامة أو ملازمة إكلينيكية معتمدة. 20 نقطة للشهر بحد أقصى 60 في السنة.' },
    { key:'reading', label:'القراءة المهنية الموجّهة', group:'self', attendable:false, rows:[6],
      why:'قراءة على المواقع المعتمدة بالساعات التدريبية، ودلائل المجلس.' },
    { key:'research', label:'النشر العلمي والمُراجعة العلمية', group:'self', attendable:false, rows:[7,8,9,10,11],
      why:'نشر أو مراجعة أو تأليف. بيتحسب بعد النشر أو المراجعة.' },
    { key:'assess', label:'التقويم المعرفي', group:'assessment', attendable:false, rows:[12],
      why:'اشتراك في الامتحانات الأكاديمية للبرامج المعتمدة.' },
    { key:'quality', label:'التقويم الذاتي والجودة والاعتماد', group:'assessment', attendable:false, rows:[13],
      why:'مشاركة في أنشطة الجودة والاعتماد.' }
  ]},
  veterinary: { absent:[], cats:[
    { key:'conf', label:'المؤتمرات والدورات وورش العمل والندوات العلمية', group:'group', attendable:true, rows:[0,1,2,3,4,5],
      delivery:'حضور في موقع الحدث أو تواصل عن بعد' },
    { key:'programs', label:'الأنشطة داخل البرامج التعليمية المعتمدة', group:'self', attendable:false, rows:[6],
      why:'برنامج معتمد بتقرير إتمام. بيتحسب لكل عام دراسي.' },
    { key:'reading', label:'القراءة المهنية الموجّهة', group:'self', attendable:false, rows:[7,8,9,10],
      why:'قراءة كتاب أو دليل أو دورية أو مقال. أقصى 5 نقاط في السنة.' },
    { key:'research', label:'النشر العلمي والمُراجعة العلمية', group:'self', attendable:false, rows:[11,12,13,14,15],
      why:'نشر أو مراجعة أو تأليف. بيتحسب بعد النشر أو المراجعة.' },
    { key:'assess', label:'التقويم المعرفي', group:'assessment', attendable:false, rows:[16],
      why:'اشتراك في التقويم المعرفي لبرنامج معتمد.' },
    { key:'review', label:'التقويم الذاتي والمُراجعة والتدقيق', group:'assessment', attendable:false, rows:[17],
      why:'مشاركة في برامج الجودة والمراجعة والتقويم الذاتي.' }
  ]},
  nursing: { absent:[], cats:[
    { key:'all', label:'النشاطات ونقاطها', group:'all', attendable:true,
      rows:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22],
      delivery:'النقاط في التمريض لكل نشاط، مش لكل ساعة' }
  ]}
};

/* build each specialty's cats from the model, then rebuild its groups in the source's order
   so the points table and the activity chips read the same list */
(function buildCatModel(){
  Object.keys(EHC).forEach(function(key){
    const t = EHC[key];
    if (!t || !t.groups || !t.groups.length) return;
    const flat = t.groups.reduce(function(a,g){ return a.concat(g.rows); }, []);
    const m = CAT_MODEL[key];
    if (!m) return;
    t.cats = m.cats.map(function(c){
      const rows = c.rows.map(function(i){ return flat[i]; }).filter(Boolean);
      return { key:c.key, label:c.label, group:c.group, attendable:!!c.attendable,
               why:c.why || '', delivery:c.delivery || '', rows:rows };
    }).filter(function(c){ return c.rows.length; });
    t.absent = m.absent || [];
    const order = ['group','self','assessment','all'];
    const labelOf = { group:'تعليم جماعي', self:'تعلم ذاتي', assessment:'تقييم', all:'النشاطات ونقاطها' };
    const groups = [];
    order.forEach(function(gk){
      const cs = t.cats.filter(function(c){ return c.group === gk; });
      if (!cs.length) return;
      const rows = [];
      cs.forEach(function(c){ c.rows.forEach(function(r){ if (rows.indexOf(r) < 0) rows.push(r); }); });
      const old = t.groups.find(function(g){ return g.key === gk; });
      groups.push({ key:gk, label:(old && old.label) || labelOf[gk], rows:rows });
    });
    t.groups = groups;
  });
})();
