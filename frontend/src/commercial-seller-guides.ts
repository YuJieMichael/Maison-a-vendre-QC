import type {CommercialPage} from './commercial-content-types.ts';

export const commercialSellerGuides = [
  {
    id:'selling-hospitality',intent:'prepare-hotel-motel-marketplace-listing',sector:'hotel-motel',kind:'seller',
    related:['hotel-acquisition','motel-evaluation','hotels-for-sale','selling-commercial'],resources:['vendre-hotel-chambres'],sources:['purchase','lodging'],updated:'2026-12-20',review:'editorial-ready',
    editions:{
      en:{slug:'list-a-hotel-or-motel',title:'List a Québec hotel or motel: prepare the sale information',intro:'Help buyers browsing a broad Québec property marketplace understand the location, property and business in your sale, with a clear route to confidential details.',sections:[
        ['Write an inventory-oriented listing', 'Start with the municipality, type of lodging, public location details and whether the asking price includes the real estate, operating company or both. Attach a dated summary of the rooms and assets you are offering. Distinguish rooms in service from rooms awaiting work, and explain any element that will be negotiated separately.'],
        ['Choose public material that supports comparison', 'Select current images you are authorized to share, explain what each photo depicts, and provide a factual description of the building, parking and common facilities. If the address or photos are confidential, say what can be disclosed after enquiry. Do not use room sales or occupancy figures without mentioning their period and source.'],
        ['Prepare a staged response to serious buyers', 'Keep a separate document package with ownership or lease records, accommodation registration information, room inventory, equipment list, maintenance history and period-labelled operating summaries. Remove personal customer and staff records from material intended for public viewing. Agree how a qualified buyer may inspect sensitive records and how outstanding questions will be answered.'],
      ]},
      fr:{slug:'publier-hotel-ou-motel',title:'Publier un hôtel ou un motel à vendre au Québec',intro:'Aidez l’acheteur qui compare plusieurs catégories de biens immobiliers à comprendre le secteur, l’immeuble et l’exploitation inclus dans votre vente.',sections:[
        ['Rédigez une annonce qui facilite la comparaison', 'Commencez par la municipalité, le type d’hébergement, les renseignements de localisation publiables et ce que comprend le prix : immeuble, entreprise ou les deux. Préparez un sommaire daté des chambres et des actifs cédés. Distinguez les chambres en service de celles qui nécessitent des travaux et précisez les éléments à négocier séparément.'],
        ['Choisissez des renseignements publics vérifiables', 'Retenez des images actuelles dont vous autorisez la diffusion, décrivez leur contenu et présentez les caractéristiques réelles du bâtiment, du stationnement et des espaces communs. Si l’adresse ou les photos sont confidentielles, précisez les renseignements accessibles sur demande. Pour des chiffres de ventes ou d’occupation, indiquez toujours la période et la source.'],
        ['Préparez les réponses aux acheteurs intéressés', 'Conservez à part les documents de propriété ou de bail, les renseignements d’enregistrement touristique, l’inventaire des chambres et équipements, l’historique d’entretien et les sommaires d’exploitation datés. Retirez les renseignements personnels des clients et employés des pièces à publier. Définissez les modalités de consultation des dossiers sensibles et de réponse aux questions en suspens.'],
      ]},
      zh:{slug:'list-a-hotel-or-motel',title:'在魁北克发布酒店或汽车旅馆出售挂牌',intro:'让比较魁北克不同类型物业的买方看懂挂牌的地段、物业及经营业务，并清楚了解进一步索取资料的方式。',sections:[
        ['从便于比较的挂牌资料写起', '首先说明所在市镇、住宿类型、可以公开的位置，以及价格是否包含房地产、经营企业或两者。准备注明日期的客房及转让资产汇总。将正在使用的客房和需要维修的客房分开说明，单列需要另行协商的资产。'],
        ['选择可用于比较的公开材料', '使用有权发布的近期图片，说明图片展示的内容，并如实介绍楼宇、停车位和公共设施。地址或照片需要保密时，说明有哪些信息可以在买方咨询后提供。若公布客房销售或入住数据，应注明统计期间和依据。'],
        ['分阶段准备向买方交付资料', '另行整理产权或租约、旅游住宿登记资料、房间与设备清单、维护记录以及注明期间的经营汇总。公开材料中删除客户及员工的个人资料。事先确定合资格买方查阅敏感资料的方式，以及如何回答尚待核实的问题。'],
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
    related:['hotel-acquisition','hotels-for-sale','motels-for-sale'],sources:['lodgingMetrics'],enquiry:'hotel-motel',updated:'2026-12-20',review:'editorial-ready',
    editions:{
      en:{slug:'hotel-occupancy-adr-revpar-calculator',title:'Compare hotel occupancy, ADR and RevPAR before buying',intro:'Compare room sales across advertised Québec lodging properties with three measures calculated on the same date range. Enter only room revenue and supported room-night counts.',sections:[
        ['Prepare the inputs for a property comparison', 'Multiply the number of rooms available each day by the number of days they were available, or sum the daily counts as availability changes. Use the corresponding sold room-nights and accommodation revenue. Apply a consistent policy for closures and report excluded rooms. Keep shop, catering or other business receipts separate.'],
        ['Read the three indicators', 'Occupancy expresses sold room-nights as a percentage of available room-nights. ADR is accommodation revenue per sold room-night. RevPAR is accommodation revenue divided by available room-nights. RevPAR combines the effects of occupancy and rate, so properties with different room counts can be compared on a common basis.'],
        ['Try a hypothetical comparison', 'Hotel A offers twenty rooms for thirty days (600 available room-nights), sells 360 and receives $43,200 in room revenue. The results are 60% occupancy, $120 ADR and $72 RevPAR. Hotel B offers fifteen rooms over thirty days (450), sells 315 and receives $34,650. Its results are 70%, $110 and $77. The second hotel has higher RevPAR despite lower total room revenue. These inputs are illustrative, not market data.'],
        ['Use the results to request supporting information', 'Ask for the underlying records and compare identical periods. Separate all costs of the property and business from these room-revenue indicators, including maintenance, payroll and planned work. RevPAR does not measure operating profit, property value or return on the purchase price. Use the hotel purchase checklist to examine the sale scope before making a decision.'],
      ]},
      fr:{slug:'calculateur-occupation-tarif-revpar-hotel',title:'Comparer taux d’occupation, tarif moyen et RevPAR avant un achat',intro:'Comparez les ventes de chambres de différents hébergements québécois à l’aide de trois mesures calculées sur une période identique. Saisissez uniquement les recettes de chambres et les nuitées documentées.',sections:[
        ['Préparez les données de comparaison immobilière', 'Multipliez le nombre de chambres offertes chaque jour par les jours concernés ou additionnez les relevés quotidiens si la disponibilité varie. Utilisez les nuitées vendues et les recettes d’hébergement correspondantes. Appliquez le même traitement aux fermetures en précisant les chambres exclues. Isolez les recettes de boutique, de restauration et des autres activités.'],
        ['Lisez les trois indicateurs', 'Le taux d’occupation est le pourcentage des nuitées disponibles qui ont été vendues. Le tarif moyen correspond aux recettes d’hébergement par nuitée vendue. Le RevPAR divise les recettes par les nuitées disponibles. Cette dernière mesure combine l’effet du tarif et de l’occupation pour comparer des établissements de tailles différentes.'],
        ['Essayez un exemple fictif', 'L’hôtel A offre vingt chambres pendant trente jours (600 nuitées disponibles), en vend 360 et reçoit 43 200 $ de recettes de chambres. Il obtient 60 % d’occupation, 120 $ de tarif moyen et 72 $ de RevPAR. L’hôtel B offre quinze chambres pendant trente jours (450 nuitées), en vend 315 pour 34 650 $. Ses résultats sont 70 %, 110 $ et 77 $. Son RevPAR est supérieur malgré des recettes totales moindres. Ces chiffres servent uniquement d’illustration.'],
        ['Utilisez le résultat pour demander les justificatifs', 'Demandez les pièces d’origine et comparez des périodes identiques. Évaluez séparément les coûts immobiliers et opérationnels, dont l’entretien, la main-d’œuvre et les travaux prévus. Le RevPAR ne mesure ni le bénéfice d’exploitation, ni la valeur de l’immeuble, ni le rendement sur le prix d’achat. La liste d’achat d’un hôtel vous aide à étudier les éléments compris avant une décision.'],
      ]},
      zh:{slug:'hotel-occupancy-adr-revpar-calculator',title:'买酒店前比较入住率、ADR与RevPAR',intro:'使用相同统计期间的三个指标比较魁北克不同住宿挂牌项目的客房销售，只填写有凭证支持的间夜数和住宿收入。',sections:[
        ['整理用于物业对比的输入数据', '把每天可以出售的客房数按开放天数累计。如果可售房数变化，就逐日相加。使用对应期间的售出间夜数和住宿收入。停用客房应采用统一统计口径，并说明排除的客房。商店、餐饮等其他收入应另行记录。'],
        ['理解三个指标之间的关系', '入住率是售出间夜数占可售间夜数的百分比。平均房价（ADR）为每个售出间夜带来的住宿收入。每间可售房收入（RevPAR）为住宿收入除以可售间夜数。RevPAR综合反映房价与销售程度，便于比较规模不同的酒店。'],
        ['试算一组假设案例', '酒店甲二十间房开放三十天，可售600间夜，售出360间夜，客房收入43,200加元，算得入住率60%、平均房价120加元、RevPAR为72加元。酒店乙十五间房开放三十天，可售450间夜，售出315间夜，收入34,650加元，三个指标分别为70%、110加元和77加元。乙的总收入较低，但RevPAR较高。上述数字仅为计算示例。'],
        ['根据结果索取交易凭证', '要求提供原始经营记录，并比较相同统计期间。楼宇及企业的维护、工资和计划工程等费用应另行估算。RevPAR不能直接反映营业利润、物业价值或购买价格的投资回报。决定前可结合酒店收购清单，了解交易包含哪些资产。'],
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
