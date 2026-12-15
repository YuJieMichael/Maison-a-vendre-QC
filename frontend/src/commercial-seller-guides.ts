import type {CommercialPage} from './commercial-content-types.ts';

export const commercialSellerGuides = [
  {
    id:'selling-hospitality',intent:'prepare-hotel-motel-marketplace-listing',sector:'hotel-motel',kind:'seller',
    related:['hotel-acquisition','motel-evaluation','hotels-for-sale','selling-commercial'],resources:['vendre-hotel-chambres'],sources:['purchase'],updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'list-a-hotel-or-motel',title:'Prepare to list a hotel or motel for sale in Québec',intro:'Show prospective lodging buyers what they can compare while keeping booking records, guest information and confidential documents private.',sections:[
        ['Distinguish the property from the business', 'State whether the asking price includes the building, an operating business or both. State the room count supported by the materials you can supply. Separate out-of-service rooms and record when the count was taken.'],
        ['Prepare a public file and a separate buyer file', 'Use images you have permission to publish and provide a public description of the facilities. Keep detailed monthly accounts, reservations, names and contracts for a controlled review with qualified buyers. Note which summaries you are willing to share on enquiry.'],
      ]},
      fr:{slug:'publier-hotel-ou-motel',title:'Préparer une annonce de vente d’hôtel ou de motel au Québec',intro:'Présentez les renseignements utiles aux acheteurs sans publier les réservations, les renseignements sur les clients ni les pièces confidentielles.',sections:[
        ['Distinguez l’immeuble de l’exploitation', 'Indiquez si le prix comprend l’immeuble, l’entreprise ou les deux. Appuyez le nombre de chambres par un relevé daté et précisez le nombre de chambres hors service.'],
        ['Préparez un dossier public et un dossier de vérification', 'Utilisez des photos que vous avez le droit de publier et décrivez les installations visibles. Réservez les comptes détaillés, les réservations, les noms et les contrats à une consultation encadrée. Indiquez quels sommaires vous pourrez communiquer sur demande.'],
      ]},
      zh:{slug:'list-a-hotel-or-motel',title:'在魁北克发布酒店或汽车旅馆出售信息',intro:'公开便于买方比较的资料，把订房、住客资料和保密文件留给受控查阅。',sections:[
        ['区分物业与经营', '说明叫价包含建筑物、经营业务，还是两者。客房数应有注明日期的清单支持，暂停使用的客房单独列明。'],
        ['分开准备公开和保密文件', '使用有权发布的照片，公开说明设施。详细月账、预订信息、姓名和合同留待符合条件的买方按约查阅。说明可以应询提供哪些汇总资料。'],
      ]},
    },
  },
  {
    id:'restaurant-seller',intent:'prepare-restaurant-marketplace-listing',sector:'restaurant',kind:'seller',
    related:['restaurants-for-sale','restaurant-equipment','restaurant-premises','selling-commercial'],sources:['diligence'],updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'list-a-restaurant',title:'Prepare a restaurant for sale in Québec',intro:'Write a listing that helps buyers understand your restaurant’s operating format, included assets and premises.',sections:[
        ['Describe your service and sale scope', 'State whether the operation mainly serves dine-in, takeaway, delivery or a mix. Make a clear schedule of the equipment, fixtures and brand assets you intend to include. Identify supplier-owned items separately.'],
        ['Prepare a controlled buyer package', 'Collect a copy of the applicable lease documents, a current equipment schedule and period-labelled sales summaries if you are prepared to share them. Avoid adding staff personal data, recipes or named customer records to the public listing.'],
      ]},
      fr:{slug:'publier-restaurant-a-vendre',title:'Préparer la mise en vente d’un restaurant au Québec',intro:'Rédigez une annonce qui décrit le mode de service, les actifs compris et les locaux de votre restaurant.',sections:[
        ['Décrivez le service et ce qui est cédé', 'Précisez si le restaurant fait surtout du service en salle, des commandes à emporter, de la livraison ou une combinaison. Préparez une liste de l’équipement, des installations et des éléments de marque compris. Isolez le matériel des fournisseurs.'],
        ['Préparez un dossier à partager de façon encadrée', 'Rassemblez les documents du bail, l’inventaire à jour et des sommaires de ventes datés si vous souhaitez les communiquer. Évitez de publier les renseignements personnels du personnel, les recettes et les données nominatives de la clientèle.'],
      ]},
      zh:{slug:'list-a-restaurant',title:'在魁北克准备发布餐厅转让信息',intro:'用一份清楚的挂牌说明，介绍餐厅经营方式、包含资产及场地条件。',sections:[
        ['说明服务方式和转让范围', '写清业务以堂食、外带还是外卖为主，或三者兼有。列出拟转让的设备、固定装置和品牌资产。供货商所有的物品单独注明。'],
        ['把详细资料留给后续查验', '准备相关租约、更新过的设备清单和标明期间的销售汇总，按约定提供。公开挂牌中不放员工个人资料、配方或有姓名的顾客记录。'],
      ]},
    },
  },
  {
    id:'daycare-seller',intent:'prepare-daycare-marketplace-listing',sector:'daycare',kind:'seller',
    related:['daycare-acquisition','daycare-premises','selling-commercial'],resources:['vendre-garderie-inventaire'],sources:['childcare'],updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'list-a-daycare',title:'Prepare a daycare listing for sale in Québec',intro:'Describe what a daycare buyer can compare while protecting the privacy of children, families and staff.',sections:[
        ['Make the published facts easy to interpret', 'Identify the premises arrangement and assets included. Label the place count as advertised and distinguish it from actual attendance. Only state a funding or operating status that you can substantiate, and refer transfer questions to the appropriate authority.'],
        ['Prepare information at two privacy levels', 'Publish the facts you are authorized to share. Keep internal records in a separate folder and prepare dated, anonymous summaries for a later review. Do not include names, staff records or photos of identifiable children in the public listing.'],
      ]},
      fr:{slug:'publier-garderie-a-vendre',title:'Préparer l’annonce de vente d’une garderie au Québec',intro:'Décrivez les faits utiles à un acheteur tout en protégeant la vie privée des enfants, des familles et du personnel.',sections:[
        ['Rendez les faits publiés faciles à interpréter', 'Indiquez le mode d’occupation des locaux et les actifs compris. Présentez les places comme annoncées et distinguez-les des présences réelles. Appuyez tout renseignement sur le financement ou l’exploitation et renvoyez les questions de transfert à l’autorité compétente.'],
        ['Préparez deux niveaux de renseignements', 'Publiez les faits dont vous pouvez autoriser la diffusion. Préparez à part des sommaires anonymes et datés pour une vérification ultérieure. Ne publiez ni noms, ni dossiers du personnel, ni photos permettant de reconnaître des enfants.'],
      ]},
      zh:{slug:'list-a-daycare',title:'在魁北克准备发布托儿机构出售信息',intro:'提供买方可比较的资料，同时保护儿童、家庭和工作人员的隐私。',sections:[
        ['把事实写清楚', '说明使用场地的方式及包含的经营资产。明确注明挂牌名额，与实际到园人数区分。补贴或经营状态要有依据，涉及变更或交接的问题交主管部门确认。'],
        ['将公开资料与内部材料分开', '只公开有权分享的资料。把内部材料单独存放，另做有日期的匿名汇总供日后查验。公开信息不要放姓名、员工档案或可辨认儿童身份的照片。'],
      ]},
    },
  },
  {
    id:'selling-commercial',intent:'prepare-commercial-property-marketplace-listing',sector:'commercial',kind:'seller',
    related:['selling-hospitality','restaurant-seller','daycare-seller','commercial-building','business-records'],sources:['diligence'],updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'list-a-commercial-property',title:'List a commercial property or business in Québec',intro:'Prepare a public listing with a clear transaction scope and organize the records that buyers are likely to request.',sections:[
        ['Put the transaction scope before the asking price', 'Identify what is offered: a building, an operating business, or the two together. Separate what is included from what must be negotiated. If part of the property is occupied, describe the occupancy without exposing tenant names or private lease terms.'],
        ['Prepare a dated schedule for buyer enquiries', 'Organize floor areas, photographs you can publish, the public location description and the available operating or building records. Attach dates and units where useful. Prepare a separate redacted set for information you only share during due diligence.'],
      ]},
      fr:{slug:'publier-immeuble-commercial-entreprise',title:'Publier un immeuble commercial ou une entreprise au Québec',intro:'Préparez une annonce qui précise les éléments vendus et rassemblez les pièces qu’un acheteur pourrait demander.',sections:[
        ['Précisez ce que le prix couvre', 'Indiquez si vous vendez un immeuble, une entreprise en exploitation ou les deux. Distinguez les éléments compris de ceux à négocier. Si le bâtiment est occupé, décrivez l’occupation sans publier les noms ni les modalités privées des baux.'],
        ['Organisez un dossier daté pour les demandes', 'Rassemblez les superficies, les photos publiables, la description publique du secteur et les documents disponibles. Ajoutez les dates et unités utiles. Gardez séparément les pièces expurgées réservées à la vérification diligente.'],
      ]},
      zh:{slug:'list-a-commercial-property',title:'在魁北克发布商业物业或企业出售信息',intro:'先整理公开挂牌的交易范围，再准备潜在买方可能索取的文件。',sections:[
        ['在报价前明确出售内容', '说明是出售楼宇、在营企业，还是两者一起出售。分清已包括和有待协商的项目。物业已出租时可说明总体占用情况，但不公开租户姓名或私密租约条款。'],
        ['准备注明日期的查询材料', '整理面积、可公开照片、可公开位置和可提供的经营或建筑材料，必要时写明日期与单位。需要保密的资料另做脱敏版本，留到尽调时提供。'],
      ]},
    },
  },
  {
    id:'hotel-occupancy-tool',intent:'calculate-hotel-occupancy-adr-and-revpar',sector:'hotel-motel',kind:'tool',
    related:['hotel-acquisition','hotels-for-sale','motels-for-sale'],sources:['lodgingMetrics'],enquiry:'hotel-motel',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'hotel-occupancy-adr-revpar-calculator',title:'Hotel occupancy, ADR and RevPAR calculator',intro:'Calculate occupancy, average daily rate and room revenue per available room from records covering the same period.',sections:[
        ['Count room-nights, then enter room revenue', 'A room available for three nights represents three available room-nights. Enter available and sold room-nights from the same period and the room revenue for that period. Track out-of-service rooms and use the same reporting method for each comparison.'],
        ['Compare the three measures together', 'Occupancy divides rooms sold by rooms available. Average daily rate divides room revenue by room-nights sold. RevPAR divides room revenue by available room-nights. These measures concern lodging sales and do not account for operating expenses.'],
      ]},
      fr:{slug:'calculateur-occupation-tarif-revpar-hotel',title:'Calculateur hôtelier du taux d’occupation, du tarif moyen et du RevPAR',intro:'Calculez le taux d’occupation, le tarif journalier moyen et le revenu par chambre disponible à partir de relevés de la même période.',sections:[
        ['Comptez les nuitées, puis saisissez les revenus de chambres', 'Une chambre offerte trois nuits représente trois nuitées disponibles. Saisissez les nuitées disponibles, les nuitées vendues et les revenus de chambres de la même période. Documentez les fermetures et gardez une méthode de comptage constante.'],
        ['Lisez les trois mesures ensemble', 'Le taux d’occupation divise les nuitées vendues par les nuitées disponibles. Le tarif moyen divise les revenus par les nuitées vendues. Le RevPAR divise ces revenus par les nuitées disponibles. Aucun de ces indicateurs ne tient compte des dépenses d’exploitation.'],
      ]},
      zh:{slug:'hotel-occupancy-adr-revpar-calculator',title:'酒店入住率、平均房价与每间可售房收入计算器',intro:'使用同一期间的记录，计算入住率、平均房价（ADR）和每间可售房收入（RevPAR）。',sections:[
        ['先数间夜，再填客房收入', '一间房开放三晚，就是三个可售间夜。填写同一期间的可售间夜、售出间夜及客房收入。记录停用房间，用一致的口径比较不同期间。'],
        ['结合三个指标判断', '入住率等于售出间夜除以可售间夜；平均房价等于客房收入除以售出间夜；每间可售房收入等于客房收入除以可售间夜。这些都是客房销售指标，不计经营费用。'],
      ]},
    },
  },
  {
    id:'restaurant-margin',intent:'calculate-restaurant-operating-margin',sector:'restaurant',kind:'tool',
    related:['restaurant-acquisition','restaurants-for-sale','restaurant-premises'],sources:['foodMetrics'],enquiry:'business',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'restaurant-operating-margin-calculator',title:'Restaurant operating margin calculator',intro:'Use figures from the same period to calculate operating profit and margin from your own restaurant records.',sections:[
        ['Use comparable inputs', 'Enter operating revenue and operating expenses on the same accounting basis. Include food, labour, occupancy and delivery fees in expenses if included in your operating accounts. Enter non-negative amounts in Canadian dollars. Revenue must be greater than zero.'],
        ['Interpret the result carefully', 'The calculator subtracts operating expenses from operating revenue, then divides the difference by operating revenue. The result is not cash flow or a valuation. Compare equivalent periods and record whether owner labour, one-off costs or accounting differences affect comparability.'],
      ]},
      fr:{slug:'calculateur-marge-exploitation-restaurant',title:'Calculateur de marge d’exploitation d’un restaurant',intro:'Calculez le résultat et la marge d’exploitation d’un restaurant à partir de données de la même période.',sections:[
        ['Utilisez une base comparable', 'Saisissez les produits et charges d’exploitation sur la même base comptable. Incluez les coûts alimentaires, de main-d’œuvre, d’occupation et de livraison lorsqu’ils figurent aux charges d’exploitation. Saisissez des montants non négatifs en dollars canadiens et des produits supérieurs à zéro.'],
        ['Interprétez le résultat avec prudence', 'Le calcul soustrait les charges des produits et divise la différence par les produits. Ce résultat ne mesure ni la trésorerie ni la valeur de l’entreprise. Comparez des périodes semblables et notez les différences liées au travail du propriétaire, à une dépense ponctuelle ou aux choix comptables.'],
      ]},
      zh:{slug:'restaurant-operating-margin-calculator',title:'餐厅营业利润率计算器',intro:'用同一期间的营业收入和营业支出，计算营业利润与营业利润率。',sections:[
        ['确保收支口径一致', '用同一会计口径输入营业收入和支出。若食材、人工、场地及外卖平台费用已计入营业支出，请一并填写。金额以加元计，不填负数，营业收入须大于零。'],
        ['了解结果的范围', '先用营业收入减去营业支出，再用差额除以营业收入。结果不是现金流或企业估值。请比较相同期间，并注明业主亲自工作、一次性费用或会计口径差异。'],
      ]},
    },
  },
] satisfies CommercialPage[];
