import type {CommercialPage} from './commercial-content-types.ts';

export const commercialAcquisitionGuides = [
  {
    id:'hotel-acquisition',intent:'hotel-acquisition-record-request',sector:'hotel-motel',kind:'guide',
    related:['hotels-for-sale','motel-evaluation','hotel-occupancy-tool','commercial-building'],resources:['hotel-lingerie','vendre-hotel-chambres'],sources:['diligence','lodging'],enquiry:'hotel-motel',existingCategory:'hotel-motel',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'hotel-acquisition-checklist',title:'Québec hotel acquisition checklist',intro:'A printable request list for checking room sales, maintenance and the assets included in a hotel purchase.',sections:[
        ['Build a month-by-month room reconciliation', 'Make one row per month. Record available room-nights, paid room-nights, room revenue and out-of-service room-nights. Reconcile reservations with settlement and cancellation records, then check accommodation revenue against the accounts.', ['Request the room list and monthly booking exports.', 'Record the dates and reasons rooms were taken out of service.', 'Separate restaurant, event and other receipts from room revenue.']],
        ['Check the operating handover', 'Walk two rooms of each type with the maintenance log. Record open work orders, replacement timing, who controls reservations and whether vendor agreements or building assets are included. Route questions on the intended operation to the tourism authority and municipality.', ['Ask for the included asset schedule and existing agreements.', 'Separate routine maintenance from planned capital work.', 'Record questions for the relevant authorities before making assumptions.']],
      ]},
      fr:{slug:'liste-achat-hotel',title:'Liste de vérification pour acheter un hôtel au Québec',intro:'Une liste imprimable de pièces à demander pour vérifier les nuitées, l’entretien et les actifs compris dans l’achat.',sections:[
        ['Rapprochez les chiffres des chambres mois par mois', 'Faites une ligne par mois avec les nuitées disponibles et payées, les revenus des chambres et les fermetures. Rapprochez les réservations des règlements et des annulations, puis vérifiez les revenus d’hébergement dans les états comptables.', ['Demander la liste des chambres et les exports de réservation.', 'Noter les dates et causes des mises hors service.', 'Isoler les revenus de restauration et d’événements.']],
        ['Préparez le transfert des opérations', 'Visitez deux chambres par catégorie avec le registre d’entretien. Relevez les travaux ouverts, les remplacements prévus et les accès aux réservations. Faites préciser les contrats et biens compris. Posez vos questions d’exploitation aux autorités compétentes.', ['Obtenir la liste des actifs et des ententes comprises.', 'Distinguer l’entretien courant des travaux majeurs.', 'Consigner les questions à poser aux autorités.']],
      ]},
      zh:{slug:'hotel-acquisition-checklist',title:'魁北克酒店收购尽调清单',intro:'可打印的资料索取清单，用来核查客房销售、维修记录和交易包含的资产。',sections:[
        ['按月对账', '每月一行，记录可售间夜、付费间夜、客房收入和停售间夜。先把订房与实际结算及退订记录核对，再把住宿收入与会计账目核对。', ['索取房型清单与每月订房报表。', '记录房间暂停出售的日期和原因。', '单列餐饮、活动及其他收入。']],
        ['落实经营交接', '拿着维修日志各查两间同类房。记录未完成的维修和更换计划，问清订房系统权限、供应协议和物业资产的交接范围。经营资质方面向旅游主管部门及市镇查询。', ['索取纳入交易的资产和协议清单。', '区分日常维修和大型更新。', '把需要主管部门确认的问题列成表。']],
      ]},
    },
  },
  {
    id:'motel-evaluation',intent:'assess-motel-site-and-seasonal-risk',sector:'hotel-motel',kind:'guide',
    related:['motels-for-sale','laurentides-lodging','hotel-acquisition'],resources:['motel-nuitees'],sources:['lodging'],enquiry:'hotel-motel',existingCategory:'hotel-motel',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'motel-purchase-site-checklist',title:'Motel purchase checklist for access and seasonal operations',intro:'Use this site visit worksheet to compare the costs and constraints that a room revenue report leaves out.',sections:[
        ['Mark the approach on a site sketch', 'Draw both approaches from the road, all driveways, guest parking, snow storage and the emergency and delivery routes. Note whether adjoining land is needed for turning or service access and ask to see the corresponding access agreement.'],
        ['Test a low-season operating plan', 'List the wings that can close, the services that must stay on and the rooms that can be reached without crossing a closed area. Ask for invoices from winter, spring thaw and the busiest month. Identify which items would stay payable even with fewer guests.'],
      ]},
      fr:{slug:'liste-achat-motel-acces-saisons',title:'Acheter un motel : vérification des accès et de la basse saison',intro:'Utilisez cette fiche de visite pour comparer les contraintes et coûts qui n’apparaissent pas dans le relevé des nuitées.',sections:[
        ['Tracez les accès sur un croquis', 'Indiquez l’arrivée par chaque sens, les entrées, le stationnement, le dépôt de neige et les trajets d’urgence et de livraison. Si des manœuvres ou des travaux exigent de passer sur un terrain voisin, demandez la pièce qui documente cet accès.'],
        ['Vérifiez le plan d’exploitation hors saison', 'Listez les ailes que vous pourriez fermer, les services à maintenir et les chambres accessibles sans traverser une zone fermée. Demandez les factures d’hiver, du dégel et du mois le plus occupé. Notez quels frais demeurent même si la fréquentation baisse.'],
      ]},
      zh:{slug:'motel-purchase-site-checklist',title:'收购汽车旅馆：车辆通行与淡季经营清单',intro:'现场走访时使用这份清单，比较单看客房销售报表无法看出的支出和限制。',sections:[
        ['画出地块的进出路线', '标出道路两个方向的入口、住客停车位、积雪堆放区、救援和送货路线。若掉头或维修需要借用相邻地块，请索取相应的通行文件。'],
        ['演练淡季经营方案', '列出可关闭的客房区、必须持续的服务、无需经过关闭区即可到达的房间。对照冬季、融雪季和旺季账单，找出住客减少后仍需支付的费用。'],
      ]},
    },
  },
  {
    id:'restaurant-acquisition',intent:'restaurant-acquisition-due-diligence',sector:'restaurant',kind:'guide',
    related:['restaurants-for-sale','restaurant-equipment','restaurant-premises','restaurant-margin'],sources:['food','diligence'],enquiry:'business',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'restaurant-acquisition-checklist',title:'Restaurant acquisition checklist for Québec buyers',intro:'Check the sales evidence, premises, equipment and handover before committing to a restaurant purchase.',sections:[
        ['Reconcile sales by sales channel', 'Take a representative month and reconcile the point-of-sale report with card settlements, deposits and delivery platform statements. Separate taxes, refunds, tips and platform fees consistently before comparing months. Ask what changed if trading days or hours differ.', ['Request daily sales by channel and deposit records.', 'List refunds, discounts and fees separately.', 'Compare the same trading period with payroll and food invoices.']],
        ['Write down what changes on handover day', 'Check access to the site, accounts, keys and equipment. Record whether suppliers or delivery platforms need new agreements. Keep the authorities’ contact details with your open questions so the next owner can verify operating requirements for the proposed activity.', ['Confirm what is conveyed and who owns it.', 'Set a date to verify the premises and the equipment in operation.', 'Confirm lease and operating questions with the relevant parties.']],
      ]},
      fr:{slug:'liste-achat-restaurant',title:'Liste de vérification pour acheter un restaurant au Québec',intro:'Vérifiez les ventes, le local, l’équipement et la passation avant de vous engager à acheter un restaurant.',sections:[
        ['Rapprochez les ventes par canal', 'Choisissez un mois représentatif. Rapprochez la caisse des règlements de cartes, des dépôts et des relevés de livraison. Traitez séparément taxes, remboursements, pourboires et commissions en gardant la même méthode d’un mois à l’autre. Vérifiez les changements d’horaire.', ['Demander les ventes quotidiennes et les traces de dépôt.', 'Distinguer les remboursements, rabais et commissions.', 'Comparer la même période avec les paies et factures alimentaires.']],
        ['Préparez le jour de la passation', 'Vérifiez l’accès au local, aux comptes, aux clés et à l’équipement. Notez quels fournisseurs et services de livraison exigent une nouvelle entente. Joignez à vos questions en suspens les coordonnées des autorités compétentes pour le projet envisagé.', ['Identifier les éléments cédés et leur propriétaire.', 'Fixer une visite avec vérification des appareils en fonctionnement.', 'Valider les questions de bail et d’exploitation auprès des parties concernées.']],
      ]},
      zh:{slug:'restaurant-acquisition-checklist',title:'魁北克餐厅收购尽调清单',intro:'签约买餐厅前，核对销售凭证、商铺、设备以及交接安排。',sections:[
        ['按渠道对照营收', '选一个有代表性的月份，把收银系统数据与刷卡结算、入账记录和外卖平台报表逐项核对。不同月份用相同口径拆分税费、退款、小费和平台抽成，并记录营业天数或时段的变化。', ['索取分渠道的日销售记录和入账凭证。', '分别记录退款、折扣和佣金。', '用同一期间的工资和进货单交叉核对。']],
        ['列出交接当天的变化', '核实场地、钥匙、账号和设备的交接方式。记录哪些供应商或外卖平台需要重新签约。将涉及经营条件的问题及主管部门联系方式一并交给接手方。', ['确认转让物品和各自的权属。', '约定营业状态下查验场地和设备的时间。', '向相关方确认租约及经营条件。']],
      ]},
    },
  },
  {
    id:'restaurant-equipment',intent:'verify-restaurant-equipment-and-inventory',sector:'restaurant',kind:'guide',
    related:['restaurants-for-sale','restaurant-acquisition','restaurant-premises'],sources:['purchase'],enquiry:'business',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'restaurant-equipment-checklist',title:'Restaurant equipment and inventory checklist',intro:'Build a purchase inventory that distinguishes owned items, leases, supplier property and stock that will be counted at closing.',sections:[
        ['Create one row per major asset', 'Use the same fields for each oven, fridge, hood and point-of-sale station: model, serial number, location, owner, observed working condition, service record and whether it is included. Ask for evidence of ownership or rental before assigning value.', ['Record refrigeration temperatures during a normal service period.', 'Request cleaning and service records for the exhaust system.', 'Check who owns branded fittings, beverage units and the payment terminals.']],
        ['Schedule a separate stock count', 'Agree when you will count stock, what unit you will use and how you will handle damaged, expired or leftover inventory. Reconcile the count against a sample of supplier invoices so you can explain the valuation basis to both parties.'],
      ]},
      fr:{slug:'liste-equipement-restaurant',title:'Liste de vérification de l’équipement d’un restaurant',intro:'Préparez un inventaire d’achat qui sépare les appareils possédés, les biens loués, le matériel de fournisseurs et le stock compté à la clôture.',sections:[
        ['Une ligne par appareil important', 'Notez pour chaque four, réfrigérateur, hotte et terminal le modèle, le numéro de série, l’emplacement, le propriétaire, l’état observé, l’entretien et l’inclusion dans le prix. Demandez une preuve de propriété ou de location avant de chiffrer le bien.', ['Relever les températures en période de service.', 'Demander le registre d’entretien et de nettoyage de l’extraction.', 'Vérifier le propriétaire des enseignes, distributeurs et terminaux.']],
        ['Planifiez un décompte distinct du stock', 'Entendez-vous sur la date, l’unité de comptage et le traitement des produits endommagés, périmés ou restants. Comparez le décompte à un échantillon de factures pour pouvoir expliquer la base de calcul aux parties.'],
      ]},
      zh:{slug:'restaurant-equipment-checklist',title:'餐厅设备与存货交接清单',intro:'制作采购清单，区分自有设备、租赁设备、供货商物品和交割时另行盘点的存货。',sections:[
        ['每台主要设备单列一行', '逐项记录烤箱、冰箱、排风罩和收银终端的型号、序号、位置、所有人、现场运行状态、保养记录及是否随交易移交。估值前先看权属或租赁凭证。', ['在正常营业时段测看冷藏设备。', '索取排风系统的清洗与保养记录。', '确认招牌、饮料机及付款终端归谁所有。']],
        ['另约存货盘点', '约定盘点日期、计量单位及残损、过期或剩余货品的处理。抽查供应商发票与盘点结果，向交易双方说明估值口径。'],
      ]},
    },
  },
  {
    id:'restaurant-premises',intent:'restaurant-lease-and-building-scope',sector:'restaurant',kind:'guide',
    related:['restaurants-for-sale','restaurant-acquisition','commercial-building'],resources:['local-commercial-loyer-additionnel'],sources:['diligence','food'],enquiry:'business',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'restaurant-lease-or-real-estate',title:'Buying a restaurant business with or without the building',intro:'Compare the real estate and occupancy documents when a restaurant is sold as a business, with its premises, or under a proposed new lease.',sections:[
        ['Make a two-column transaction summary', 'Put the operating assets and stock in one column. Put the building or lease documents in the other. If the terms only say “restaurant for sale”, ask for the exact asset schedule and the address or premises description it applies to.'],
        ['Compare total occupancy for a common period', 'For leased premises, put base rent, additional charges and buyer-paid work on the same annual grid. List renewal dates, any steps requested by the landlord and the costs of ventilation and grease equipment. Have the applicable documents reviewed before committing.'],
      ]},
      fr:{slug:'restaurant-bail-ou-immeuble',title:'Acheter un restaurant avec ou sans l’immeuble',intro:'Comparez les pièces relatives aux locaux lorsqu’un restaurant est vendu comme fonds de commerce, avec l’immeuble ou avec un nouveau bail envisagé.',sections:[
        ['Dressez un sommaire à deux colonnes', 'Placez les actifs d’exploitation et le stock dans une colonne, les pièces relatives à l’immeuble ou au bail dans l’autre. Si l’annonce indique seulement « restaurant à vendre », demandez la liste exacte des actifs et la description du local concerné.'],
        ['Comparez le coût d’occupation sur une période commune', 'Pour un local loué, alignez le loyer de base, les frais additionnels et les travaux à la charge de l’acheteur sur douze mois. Relevez les dates de renouvellement, les démarches demandées par le propriétaire et les coûts de ventilation et de gestion des graisses. Faites examiner les pièces avant de vous engager.'],
      ]},
      zh:{slug:'restaurant-lease-or-real-estate',title:'收购餐厅生意时，商铺产权是否一起转让？',intro:'对照经营资产和场地文件，区分仅收购生意、连带购买物业及另签商铺租约三种情况。',sections:[
        ['用两栏整理交易范围', '一栏写经营设备、存货等资产，另一栏放物业文件或租约。若挂牌只写餐厅出售，请索取准确的资产明细和适用的商铺说明。'],
        ['按相同期间比较场地总成本', '若为租赁场地，把基本租金、附加费用、买方承担的工程放进同一张年度表。记录续租日期、业主要求的手续及排风和油脂设备费用。承诺前请相关专业人员审阅文件。'],
      ]},
    },
  },
  {
    id:'daycare-acquisition',intent:'childcare-acquisition-attendance-and-records',sector:'daycare',kind:'guide',
    related:['daycare-premises','daycare-status','daycare-seller','business-records'],resources:['garderie-amenagement','garderie-repas'],sources:['childcare','diligence'],enquiry:'daycare',existingCategory:'daycare',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'daycare-acquisition-checklist',title:'Daycare acquisition checklist for Québec buyers',intro:'Compare advertised places with aggregate attendance, the operating setup and the documents for the actual daycare premises.',sections:[
        ['Keep three measures separate', 'Record the advertised place count, the capacity shown in the relevant operating documents and actual aggregate attendance by month and group. Ask the seller for anonymous summaries. Compare them against the period represented in the operating accounts.', ['Record each figure with its source and date.', 'Ask for aggregate schedules and attendance without children’s personal information.', 'Contact the authority directly for questions about the operator, permit or funding arrangement.']],
        ['Compare the handover and daily operations', 'Ask who handles opening and closing, meals, cleaning and coverage when a staff member is away. Map the required equipment and space to those tasks. Verify what is included and which records the buyer can obtain in a confidential review.'],
      ]},
      fr:{slug:'liste-achat-garderie',title:'Liste de vérification pour acheter une garderie au Québec',intro:'Rapprochez les places annoncées des présences agrégées, des conditions d’exploitation et des documents des locaux réellement utilisés.',sections:[
        ['Gardez trois mesures distinctes', 'Notez les places annoncées, la capacité figurant dans les documents applicables et les présences réelles agrégées par mois et par groupe. Demandez des relevés anonymes. Rapprochez-les des périodes couvertes par les comptes.', ['Associer chaque chiffre à une date et à sa source.', 'Demander des horaires et présences agrégés, sans renseignements sur les enfants.', 'Consulter l’autorité compétente pour les questions de titulaire, de permis et de financement.']],
        ['Vérifiez l’organisation quotidienne et la passation', 'Demandez qui gère les ouvertures, les fermetures, les repas, le ménage et les remplacements. Associez les tâches aux locaux et à l’équipement nécessaires. Vérifiez les biens inclus et les pièces qui peuvent être examinées de façon confidentielle.'],
      ]},
      zh:{slug:'daycare-acquisition-checklist',title:'魁北克托儿机构收购尽调清单',intro:'把挂牌名额与汇总出勤、经营安排及实际使用场地的文件逐项比对。',sections:[
        ['分别记录三种人数', '分开记录挂牌名额、经营文件所载容量以及各班组按月汇总的实到人数。向卖方索取匿名的汇总资料，与账目涵盖的期间对应起来。', ['为每项数字注明来源和日期。', '只索取汇总排班和出勤资料，不索取儿童个人信息。', '持有人、许可及补贴的问题应向主管部门直接核实。']],
        ['检查日常运营与交接', '弄清开闭园、餐食、清洁及员工缺勤时的替补如何安排，把每项任务对应到所需场地与设备。确认交易包含的资产，以及哪些文件可以在保密条件下查阅。'],
      ]},
    },
  },
  {
    id:'daycare-premises',intent:'compare-daycare-premises-included-versus-leased',sector:'daycare',kind:'guide',
    related:['daycare-acquisition','daycare-seller','commercial-building'],resources:['garderie-amenagement','vendre-garderie-inventaire'],sources:['childcare','purchase'],enquiry:'daycare',existingCategory:'daycare',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'daycare-building-or-lease',title:'Daycare acquisition with a building or leased premises',intro:'Compare the classroom, outdoor space and occupancy arrangements alongside the business assets before you evaluate a daycare transaction.',sections:[
        ['Match the proposal to the rooms actually used', 'Walk the entry, classrooms, meal space, storage and outdoor access with the seller. Mark shared corridors, pickup areas and any spaces used under a separate arrangement. Ask how those spaces are described in the property or lease documents.'],
        ['Keep building and equipment costs separate', 'List fixtures, furnishings, leased equipment and outdoor improvements separately. For leased premises, request the occupancy terms and responsibilities for repairs. For an included building, ask which current maintenance issues would remain with the property.'],
      ]},
      fr:{slug:'garderie-avec-immeuble-ou-bail',title:'Acheter une garderie avec immeuble ou en local loué',intro:'Comparez les salles, l’espace extérieur et les conditions d’occupation en même temps que les actifs de l’entreprise.',sections:[
        ['Rapprochez l’offre des espaces réellement utilisés', 'Visitez avec le vendeur l’entrée, les salles, l’espace des repas, le rangement et la cour. Repérez les passages partagés, les zones d’arrivée des parents et les espaces visés par une entente distincte. Demandez comment ces espaces figurent aux documents du local.'],
        ['Distinguez les coûts du bâtiment et du matériel', 'Séparez les installations fixes, le mobilier, les appareils loués et les aménagements extérieurs. En location, demandez les modalités d’occupation et la répartition des réparations. Si l’immeuble est compris, relevez les travaux déjà identifiés.'],
      ]},
      zh:{slug:'daycare-building-or-lease',title:'托儿机构收购：带物业还是租赁场地？',intro:'评估交易时，把教室、户外活动区及场地占用条件与经营资产分开比较。',sections:[
        ['按实际使用情况核查场地', '跟卖方从入口走到教室、餐区、储藏处和户外通道，标出共用走廊、接送等候区及另有安排的空间。核对这些空间在物业文件或租约中的描述。'],
        ['分别列出建筑与设备成本', '把固定装置、家具、租赁设备和户外改造分项记录。租用场地要看使用条款与维修分工；交易含物业则列出目前已发现而仍需处理的维修。'],
      ]},
    },
  },
  {
    id:'daycare-status',intent:'compare-documented-daycare-subsidy-status',sector:'daycare',kind:'guide',
    related:['daycare-acquisition','daycare-premises','daycare-seller'],sources:['childcareTypes','childcare'],enquiry:'daycare',existingCategory:'daycare',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'compare-daycare-subsidy-status',title:'Comparing subsidized and non-subsidized daycares in Québec',intro:'Québec distinguishes subsidized daycares, which offer the reduced contribution, from non-subsidized daycares, which set their own fees. Compare the documents for the actual establishment before relying on an advertised status.',sections:[
        ['Compare the documented operation', 'Record the establishment type and the source and date for its advertised status. Request a schedule of parent fees, anonymous attendance summaries and the establishment’s operating documents. Put the buyer’s proposed changes in a separate column so you can check them individually.'],
        ['Take ownership-change questions to the authority', 'Ask which documents identify the current operator and which questions must be addressed before committing to a different ownership or operating arrangement. Do not assume the seller’s funding, permits or authorizations will carry over to your transaction.'],
      ]},
      fr:{slug:'comparer-garderie-subventionnee-non-subventionnee',title:'Comparer les garderies subventionnées et non subventionnées au Québec',intro:'Le Québec distingue les garderies subventionnées, qui offrent la contribution réduite, et les garderies non subventionnées, qui fixent leurs frais. Vérifiez les pièces de l’établissement avant de vous fier au statut annoncé.',sections:[
        ['Comparez les renseignements documentés', 'Inscrivez le type d’établissement, la source du statut et sa date. Demandez le barème des frais aux parents, des relevés anonymes de présence et les pièces d’exploitation de l’établissement. Isolez dans une colonne les changements envisagés par l’acheteur.'],
        ['Validez les questions de changement auprès de l’autorité', 'Demandez quelles pièces identifient le titulaire et quelles questions régler avant de vous engager à modifier la propriété ou l’exploitation. Ne présumez pas que le financement, les permis ou les autorisations du vendeur suivront la transaction.'],
      ]},
      zh:{slug:'compare-daycare-subsidy-status',title:'比较魁北克有补贴和无补贴的托儿所',intro:'魁北克有补贴的托儿所适用较低的家长费用，无补贴的托儿所自行定价。收购时，应查看该机构本身的文件来核实挂牌状态。',sections:[
        ['对比有文件支持的运营信息', '记下机构类型、补贴状态的来源和资料日期，索取家长收费表、匿名出勤汇总及该机构的经营文件。把买方打算调整的事项单列，方便逐项查询。'],
        ['经营安排变更向主管部门确认', '问清哪些文件确定现有经营主体，以及拟变更所有权或经营安排时需先核实哪些事项。不要假设卖方的补贴、许可或批准会自动随交易延续。'],
      ]},
    },
  },
  {
    id:'business-records',intent:'prepare-business-acquisition-document-request',sector:'business',kind:'guide',
    related:['restaurant-acquisition','daycare-acquisition','commercial-building','selling-commercial'],resources:['acheter-commerce-stock','entreprise-passation'],sources:['purchase','diligence'],enquiry:'business',existingCategory:'business',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'business-acquisition-documents',title:'Québec business acquisition document checklist',intro:'Assemble a comparable document request before considering the asking price of an operating business.',sections:[
        ['Start with a schedule of what is offered', 'Ask for a dated inventory of property, equipment, stock, business name and commercial agreements. Identify whether the seller is offering assets or ownership interests, then have the offer documents explain what liabilities and commitments would be assumed.'],
        ['Reconcile sales and working capital by period', 'Ask for annual and interim financial statements and supporting records. Compare the same dates on receipts, receivables and supplier payables. Record what the owner supplies personally, what a buyer would have to replace and which costs were unusual.'],
      ]},
      fr:{slug:'documents-achat-entreprise',title:'Documents à demander pour acheter une entreprise au Québec',intro:'Préparez une demande de pièces comparable avant d’évaluer le prix demandé pour une entreprise en exploitation.',sections:[
        ['Dressez l’état de ce qui est offert', 'Demandez un inventaire daté des locaux, de l’équipement, du stock, du nom commercial et des ententes. Clarifiez si l’offre porte sur des actifs ou des titres de propriété, puis faites préciser dans les documents les engagements qui seraient repris.'],
        ['Rapprochez les ventes et le fonds de roulement par période', 'Demandez les états financiers annuels et intermédiaires ainsi que leurs pièces d’appui. Alignez les dates des encaissements, des comptes clients et des comptes fournisseurs. Relevez les services fournis par le propriétaire, les coûts de remplacement et les charges inhabituelles.'],
      ]},
      zh:{slug:'business-acquisition-documents',title:'魁北克企业收购文件清单',intro:'评估在营企业的叫价前，先列出交易范围，并索取可按同一期间对照的资料。',sections:[
        ['列明出售范围', '索取注明日期的清单，列清物业、设备、存货、商号和商业协议。确定拟出售的是资产还是股权，再在交易文件中逐项明确买方可能承接的责任和承诺。'],
        ['按同一期间核对销售和营运资金', '索取年度及中期财务资料和支持凭证，把收款、应收账款和应付账款的日期对齐。记录原业主亲自提供的服务、买方接手后需要补上的成本和非经常性支出。'],
      ]},
    },
  },
  {
    id:'commercial-building',intent:'review-commercial-building-before-buying',sector:'commercial',kind:'guide',
    related:['commercial-land','income-properties','restaurant-premises','selling-commercial'],resources:['local-commercial-loyer-additionnel','immeuble-commercial-vacance'],sources:['diligence','zoning'],enquiry:'commercial',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'commercial-building-checklist',title:'Québec commercial building purchase checklist',intro:'Check use, access, occupancy and building systems before deciding whether commercial premises meet your intended use.',sections:[
        ['Draw the building as you would use it', 'Mark the units, loading areas, public and staff entrances, meters and areas shared with tenants. Identify which systems serve individual units and which are shared before estimating maintenance and improvement costs.'],
        ['Reconcile the building documents with the visit', 'Compare the plans and current occupancy documents with the actual spaces. List proposed changes separately. Ask the municipality to confirm the proposed use and ask the owner for service reports, repair history and any known limits on access.'],
      ]},
      fr:{slug:'liste-achat-immeuble-commercial',title:'Liste de vérification pour acheter un immeuble commercial au Québec',intro:'Vérifiez les usages, les accès, l’occupation et les équipements du bâtiment par rapport à votre projet.',sections:[
        ['Dessinez les lieux selon votre projet', 'Repérez les locaux, quais, entrées publiques et de service, compteurs et espaces partagés. Distinguez les systèmes propres à chaque local des installations communes avant d’estimer les frais d’entretien et d’aménagement.'],
        ['Rapprochez les documents de la visite', 'Comparez les plans et les documents d’occupation avec l’aménagement réel. Isolez les changements envisagés. Demandez à la municipalité de confirmer l’usage projeté et au propriétaire de fournir les rapports d’entretien, l’historique des travaux et les restrictions d’accès connues.'],
      ]},
      zh:{slug:'commercial-building-checklist',title:'魁北克商业楼宇购前核查清单',intro:'按拟开展的业务，核查商用楼宇的用途、通行、占用情况和建筑系统。',sections:[
        ['按拟经营方式画平面简图', '标出各单元、卸货区、公共入口和员工入口、计量表及租户共用区。区分各单元专用和全楼共用的系统，再估算维护与改造支出。'],
        ['把现场与文件逐项核对', '将平面图和现有占用文件与实际空间对照，另列计划改动。拟经营用途向市镇确认，向业主索取保养、维修及已知通行限制资料。'],
      ]},
    },
  },
  {
    id:'income-properties',intent:'verify-income-property-rent-roll',sector:'plex',kind:'guide',
    related:['commercial-building','commercial-land'],resources:['plex-occupation-revenus','immeuble-commercial-vacance'],
    sources:['diligence'],enquiry:'plex',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'income-property-rent-roll-checklist',title:'Rent-roll checklist for Québec income properties',intro:'Check an income property one unit and one lease at a time. The worksheet helps you distinguish billing, rent collected and genuine vacancies.',sections:[
        ['Reconcile each unit separately', 'Make one row per unit with occupied status, rent billed, amounts collected, concessions, unpaid balances and the relevant lease dates. Collect summary data and redact tenant details when circulating your worksheet. Record any owner-occupied space separately.'],
        ['Match expenses to the same period', 'Compare recurring property costs with the same period used for rents. List completed one-time work and upcoming replacements separately. Record which expenses are paid directly by tenants and which are recovered by the owner.'],
      ]},
      fr:{slug:'immeuble-revenus-verifier-etat-locatif',title:'Vérifier l’état locatif d’un immeuble à revenus au Québec',intro:'Vérifiez l’immeuble local par local. La fiche distingue les loyers facturés, les sommes encaissées et les locaux réellement vacants.',sections:[
        ['Faites un rapprochement pour chaque local', 'Créez une ligne par local avec son occupation, les loyers facturés et perçus, les concessions, les soldes impayés et les dates du bail. Ne diffusez que des données agrégées ou expurgées. Identifiez les espaces occupés par le propriétaire.'],
        ['Alignez les dépenses sur la période des loyers', 'Rapprochez les charges courantes de la même période que les loyers. Séparez les interventions ponctuelles et les remplacements à venir. Indiquez les dépenses payées directement par les locataires et celles que le propriétaire leur refacture.'],
      ]},
      zh:{slug:'income-property-rent-roll-checklist',title:'魁北克收益型物业租金台账核查清单',intro:'逐个单元核对租约，区分应收租金、实际到账和真正空置的空间。',sections:[
        ['每个单元单列核对', '记录实际占用、应收和实收租金、减免、欠款及租约日期。传阅表格时仅保留汇总或脱敏资料。业主自用的空间要单独列出。'],
        ['让收支使用同一期间', '用和租金相同的期间汇总日常支出，另列已完成的一次性工程与未来的更换。如果费用由租户直接支付，或由业主垫付后再收取，应区分记录。'],
      ]},
    },
  },
] satisfies CommercialPage[];
