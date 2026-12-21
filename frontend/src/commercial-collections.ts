import type {CommercialPage} from './commercial-content-types.ts';

export const commercialCollections = [
  {
    id:'commercial-hub',intent:'explore-quebec-commercial-acquisitions',sector:'all',kind:'hub',
    related:['hotels-for-sale','motels-for-sale','laurentides-lodging','hotel-acquisition','motel-evaluation','hotel-occupancy-tool','selling-hospitality','restaurants-for-sale','restaurant-acquisition','restaurant-equipment','restaurant-premises','restaurant-margin','restaurant-seller','daycare-acquisition','daycare-premises','daycare-status','daycare-seller','business-records','commercial-building','income-properties','commercial-land','selling-commercial'],
    resources:['local-commercial-loyer-additionnel'],sources:['purchase'],updated:'2026-12-21',review:'editorial-ready',
    editions:{
      en:{slug:'',title:'Commercial real estate and business acquisitions in Québec',intro:'Explore Québec commercial listings and practical acquisition guides for hotels, restaurants, daycares and other operating businesses.',sections:[
        ['What are you buying?', 'Establish whether the asking price covers the operating business, the property or both. Ask for a written list of included assets, leases and exclusions before comparing two asking prices. Look for a separate description of the premises and the assets that generate income.'],
        ['Start with the trade you know', 'A lodging operator needs room-night and maintenance records. A restaurant buyer needs equipment ownership and occupancy costs. A daycare buyer needs to reconcile advertised places with attendance records. Use the checklists below to request comparable documents before deciding which listings to pursue.'],
      ]},
      fr:{slug:'',title:'Immobilier commercial et acquisition d’entreprises au Québec',intro:'Explorez les annonces commerciales au Québec et les guides d’achat consacrés aux hôtels, aux restaurants, aux garderies et à d’autres entreprises.',sections:[
        ['Qu’est-ce que le prix comprend?', 'Déterminez si le prix demandé comprend l’entreprise en exploitation, l’immeuble ou les deux. Demandez une liste écrite des actifs, des baux et des exclusions avant de comparer deux prix. Distinguez les locaux des actifs qui génèrent les revenus.'],
        ['Commencez par le secteur qui vous intéresse', 'En hébergement, examinez les nuitées et l’entretien. En restauration, vérifiez la propriété de l’équipement et le coût d’occupation. En garderie, rapprochez les places annoncées des présences réelles. Les listes de vérification ci-dessous vous aideront à demander des pièces comparables.'],
      ]},
      zh:{slug:'',title:'魁北克商业地产与企业收购',intro:'查看魁北克商业房源，以及酒店、餐厅、托儿机构和其他在营企业的收购指南。',sections:[
        ['先确认交易范围', '问清叫价涵盖的是经营业务、物业产权，还是两者都包括。比较报价前，索取包含资产、租约及排除项目的书面清单。将场地本身与产生营收的经营资产分开核对。'],
        ['按行业准备查验材料', '买酒店要看售出间夜和维修记录，买餐厅要核对设备归属与场地总成本，收购托儿机构则要对照挂牌名额与实际出勤。可以用下列清单向不同卖方索取口径一致的资料，再决定跟进哪些房源。'],
      ]},
    },
  },
  {
    id:'hotels-for-sale',intent:'buy-hotel-in-quebec',sector:'hotel-motel',kind:'collection',
    inventory:{selection:'hotels',minimum:1},related:['hotel-acquisition','laurentides-lodging','motels-for-sale'],resources:['vendre-hotel-chambres'],sources:['lodging','diligence'],enquiry:'hotel-motel',existingCategory:'hotel-motel',updated:'2026-12-21',review:'editorial-ready',
    editions:{
      en:{slug:"hotels-for-sale",title:"Hotels for sale in Québec",intro:"Compare published hotel properties on the Québec marketplace, including the real estate, operating assets and business obligations that may be part of an offer.",sections:[
        ["Start with the acquisition scope","A hotel offer can combine the building, land, furniture and an operating company, or concern an operating business occupying leased premises. Record the ownership and exclusions for each listing before comparing asking prices. If you intend to operate the lodging, verify the current registration record and the documents required for your proposed operator and location with the official Québec guidance.",["Obtain a property and equipment inventory.","Identify leases, third-party equipment and contract obligations.","Mark any unverified component as a question for the seller."]],
        ["Compare the investment required before opening","Use the same worksheet for the asking price, urgent building work, operating equipment and transition cash. For example, an illustrative $1,100,000 property with $200,000 of immediate works has a preliminary acquisition-and-work budget of $1,300,000 before other closing and operating costs. A $1,250,000 property requiring $40,000 of immediate works has a $1,290,000 subtotal. The example separates asking price from initial project requirements rather than estimating profit."],
        ["Shortlist the right asset for your plan","Place the verified room inventory and available operating statements alongside other commercial properties you are considering. Ask whether your plan depends on maintaining food service, events or a particular lease. Record the decision condition for each listing, then request the detailed acquisition checklist before making an offer."],
      ]},
      fr:{slug:"hotels-a-vendre",title:"Hôtels à vendre au Québec",intro:"Comparez les établissements hôteliers publiés sur le marché québécois, ainsi que les immeubles, actifs d’exploitation et obligations qui peuvent faire partie d’une offre.",sections:[
        ["Définissez d’abord le périmètre de l’acquisition","Une offre d’hôtel peut réunir l’immeuble, le terrain, le mobilier et une entreprise en activité, ou viser une entreprise qui exploite des locaux loués. Notez les actifs détenus et les exclusions de chaque annonce avant de comparer les prix demandés. Si vous souhaitez exploiter l’hébergement, vérifiez l’enregistrement en vigueur et les documents exigés pour votre projet auprès des sources officielles du Québec.",["Obtenez l’inventaire immobilier et celui des équipements.","Identifiez les baux, appareils de tiers et engagements contractuels.","Inscrivez chaque élément non vérifié dans les questions au vendeur."]],
        ["Comparez le budget nécessaire avant la reprise","Utilisez la même grille pour le prix demandé, les travaux urgents, le matériel d’exploitation et les liquidités de transition. Exemple hypothétique : un établissement à 1 100 000 $ exigeant 200 000 $ de travaux immédiats représente 1 300 000 $ avant les autres frais de clôture et d’exploitation. Une propriété à 1 250 000 $ nécessitant 40 000 $ de travaux représente 1 290 000 $. Cette comparaison porte sur le budget initial du projet, sans estimation de rentabilité."],
        ["Présélectionnez un actif adapté à votre projet","Placez l’inventaire vérifié des chambres et les états d’exploitation disponibles à côté des autres propriétés commerciales envisagées. Demandez si votre projet dépend du maintien de la restauration, des événements ou d’un bail particulier. Notez chaque condition de décision, puis consultez la liste détaillée de vérification avant une offre."],
      ]},
      zh:{slug:"hotels-for-sale",title:"魁北克待售酒店",intro:"在魁北克综合房地产市场比较已发布的酒店房源，并确认报价涵盖哪些不动产、经营资产及企业义务。",sections:[
        ["先明确要收购什么","酒店交易可能同时包含楼宇、土地、家具及正在经营的企业，也可能仅涉及在租赁场地开展的住宿业务。比较挂牌价之前，逐项记录每笔交易的产权和排除项目。有意继续经营住宿的买方，应通过魁北克政府官方说明核实现有登记，以及拟经营主体和地址所需的文件。",["索取不动产及设备清单。","确认租约、第三方设备及尚需履行的合同。","未获证实的项目列为向卖方提出的问题。"]],
        ["比较开业或接手前的资金需求","将挂牌价、紧急维修、经营设备及交接周转资金统一列入表格。假设一处物业报价110万加元、需立即投入20万加元维修，两项小计130万加元；另一处报价125万加元、需维修4万加元，小计129万加元。这是用于比较初始项目支出的纯示例，未包含其他交割及经营成本，不能据此推算盈利。"],
        ["筛选符合自己计划的资产","把已经核实的客房清单、可提供的经营报表与同时考虑的其他商业物业并列比较。判断经营计划是否依赖餐饮、活动或特定租约继续存在。为每个候选房源列明需要满足的条件，再使用详细收购尽调清单决定是否报价。"],
      ]},
    },
  },
  {
    id:'motels-for-sale',intent:'buy-motel-in-quebec',sector:'hotel-motel',kind:'collection',
    inventory:{selection:'motels',minimum:1},related:['motel-evaluation','hotels-for-sale','laurentides-lodging'],resources:['motel-nuitees'],sources:['lodging','diligence'],enquiry:'hotel-motel',existingCategory:'hotel-motel',updated:'2026-12-21',review:'editorial-ready',
    editions:{
      en:{slug:"motels-for-sale",title:"Motels for sale in Québec",intro:"Explore verified motel listings in Québec and compare each property with your broader commercial acquisition plan, from land and buildings to the operating business.",sections:[
        ["Distinguish the physical asset from the operating business","On a real estate marketplace, identical asking prices can cover different assets. Ask whether the offer includes the land and structures, furnishings, business name, established booking channels or only selected equipment. Record the known lot boundaries, shared access and leased assets before comparing properties.",["Identify the cadastral lot and building scope.","Request the equipment and contract schedules.","Identify other parties whose agreement is needed for the proposed transaction."]],
        ["Build a property-specific repair allowance","Review the roof, building envelope, plumbing, heating and parking condition alongside the available operating records. Obtain actual estimates for immediate work. For an illustrative comparison, two properties with asking prices of $930,000 and $1,020,000 might require $130,000 and $40,000 of urgent work, respectively. Both subtotals would be $1,060,000 before other acquisition and operating costs. Use real quotations for your own decision."],
        ["Confirm whether the location suits your intended use","If your plan involves continuing lodging, adding units or another commercial use, contact the municipality and consult Québec’s official tourist accommodation information about the proposed project. An attractive roadside or resort location alone does not establish permission or demand. Compare your verified conditions with hotel and other commercial listings before shortlisting."],
      ]},
      fr:{slug:"motels-a-vendre",title:"Motels à vendre au Québec",intro:"Découvrez les motels québécois dont la catégorie a été vérifiée et comparez chaque propriété dans le cadre d’un projet d’acquisition commercial plus large, du terrain à l’entreprise exploitante.",sections:[
        ["Distinguez le bien immobilier de l’entreprise","Sur un marché immobilier, deux prix demandés identiques peuvent porter sur des actifs différents. Vérifiez si l’offre comprend le terrain et les bâtiments, le mobilier, le nom commercial, les canaux de réservation établis ou seulement certains équipements. Relevez les limites connues du lot, les accès partagés et les actifs loués avant de comparer.",["Identifiez le lot cadastral et les bâtiments compris.","Demandez les inventaires d’équipements et de contrats.","Repérez les tiers dont l’accord est nécessaire au projet."]],
        ["Prévoyez une enveloppe de travaux propre à chaque immeuble","Examinez la toiture, l’enveloppe, la plomberie, le chauffage et le stationnement avec les documents d’exploitation disponibles. Demandez de vrais devis pour les besoins immédiats. Dans un exemple hypothétique, deux propriétés affichées à 930 000 $ et 1 020 000 $ exigeraient respectivement 130 000 $ et 40 000 $ de travaux urgents. Les deux sous-totaux seraient de 1 060 000 $ avant les autres frais d’acquisition et d’exploitation. Utilisez les devis réels pour décider."],
        ["Confirmez l’usage envisagé à cet emplacement","Si votre projet prévoit le maintien de l’hébergement, l’ajout d’unités ou une autre activité commerciale, consultez la municipalité et l’information officielle du Québec sur l’hébergement touristique. Un emplacement près d’une route ou d’une destination de vacances ne suffit pas à établir un droit d’usage ni la demande. Rapprochez les conditions vérifiées de vos autres choix hôteliers et commerciaux."],
      ]},
      zh:{slug:"motels-for-sale",title:"魁北克待售汽车旅馆",intro:"浏览已核实分类的魁北克汽车旅馆房源，将每处地块、楼宇及经营业务置于更广泛的商业地产收购计划中比较。",sections:[
        ["区分物业实体和经营业务","在综合房地产市场，相同挂牌价可能对应完全不同的资产。确认报价是否包括土地、建筑、家具、商号、现有订房渠道，或仅包括部分设备。比较前记录已经明确的地块边界、共用通道及租赁资产。",["确认地籍宗地和交易包含的建筑物。","索取设备及合同清单。","确认拟交易所需取得同意的其他当事人。"]],
        ["为每处不动产单独列出维修预算","将屋顶、外墙围护、给排水、供暖及停车场状况与可提供的经营资料结合检查，并取得即时维修的实际报价。例如假设两处物业挂牌93万和102万加元，分别需要13万和4万加元紧急维修，两者小计均为106万加元，尚未包含其他收购和经营成本。以上仅为说明比较方法的假设数字，实际决策应以真实报价为准。"],
        ["按地址核实拟经营用途","若计划继续住宿经营、增设客房或开展其他商业用途，请向所在地市镇核实，并查阅魁北克政府关于旅游住宿的官方信息。靠近道路或度假目的地并不能直接证明可获许可或具有需求。将已确认的条件与酒店及其他商业物业一并比较，再筛选候选房源。"],
      ]},
    },
  },
  {
    id:'restaurants-for-sale',intent:'buy-restaurant-in-quebec',sector:'restaurant',kind:'collection',
    inventory:{selection:'restaurants',minimum:1},related:['restaurant-acquisition','restaurant-equipment','restaurant-premises','restaurant-seller','restaurant-margin'],sources:['food'],enquiry:'business',existingCategory:'business',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'restaurants-for-sale',title:'Restaurants for sale in Québec',intro:'Browse listings explicitly identified as restaurant or food-service businesses. Check the listing and sale documents to see whether the premises are included.',sections:[
        ['Compare businesses on equal terms', 'Write down the annual base rent and additional charges, equipment included, seats actually set up, and sales split by counter, dining room and delivery. Mark unavailable items as unknown. A delivery-heavy operation and a dining room can have very different labour, space and equipment needs.'],
        ['Request documents before relying on “turnkey”', 'Obtain the equipment list, a sample occupancy invoice and the available lease documents. Ask which equipment is rented or belongs to a supplier. If an operating permission matters to your plan, check directly with the authority that handles it.'],
      ]},
      fr:{slug:'restaurants-a-vendre',title:'Restaurants à vendre au Québec',intro:'Parcourez les annonces identifiées comme restaurants ou entreprises de restauration. Vérifiez dans l’annonce et les documents de vente si les locaux sont compris.',sections:[
        ['Comparez les commerces sur la même base', 'Inscrivez le loyer de base annuel, les frais additionnels, l’équipement inclus, les places effectivement aménagées et la répartition des ventes entre comptoir, salle et livraison. Indiquez les données manquantes. Les besoins de personnel et d’équipement varient selon le modèle de service.'],
        ['Demandez les documents derrière la mention « clé en main »', 'Demandez l’inventaire, une facture type de frais d’occupation et les documents de bail disponibles. Vérifiez quels appareils sont loués ou appartiennent à un fournisseur. Adressez vos questions sur les autorisations à l’autorité compétente.'],
      ]},
      zh:{slug:'restaurants-for-sale',title:'魁北克餐厅转让与出售',intro:'查看明确归类为餐厅或餐饮经营的房源。交易是否包含商铺，请以挂牌说明和交易文件为准。',sections:[
        ['用同一张表比较生意', '记录全年基本租金、附加费用、包括哪些设备、实际设置的座位，以及堂食、柜台和外卖收入各占多少。缺项标为待核实。外卖为主的门店和堂食餐厅，人员、面积和设备需求可能不同。'],
        ['核实所谓接手即可营业', '先索取设备清单、场地费用账单和现有租约文件。确定哪些设备是租赁的，哪些属于供货商。经营计划若依赖某项许可，请直接向相关主管部门核实。'],
      ]},
    },
  },
  {
    id:'laurentides-lodging',intent:'buy-lodging-in-laurentides',sector:'hotel-motel',kind:'collection',geography:'laurentides',
    inventory:{selection:'laurentides-lodging',minimum:3},related:['hotels-for-sale','motels-for-sale','motel-evaluation'],sources:['laurentides','lodging','diligence'],enquiry:'hotel-motel',existingCategory:'hotel-motel',updated:'2026-12-21',review:'editorial-ready',
    editions:{
      en:{slug:"laurentians-hotels-motels",title:"Hotels and motels for sale in the Laurentians",intro:"Explore published lodging properties in verified Laurentians municipalities, including Sainte-Adèle, Saint-Sauveur and Mont-Tremblant when listings are available.",sections:[
        ["Make the municipality part of the comparison","When evaluating accommodation properties across the Laurentians, record the specific municipality, verified address, site access, services and distance to the locations important to your project. The regional profile is useful context, but local conditions vary by property. Compare a hotel or motel with other real estate opportunities according to your requirements instead of assuming every tourist-oriented location is interchangeable."],
        ["Separate building obligations from the operation","Use a consistent worksheet for municipal tax records, utility arrangements, seasonal maintenance contracts, available operating statements and planned building work. For each candidate, identify which expenses would stay with the property owner and which depend on the business operator. Request recent supporting invoices and note missing evidence instead of substituting regional averages.",["Record the municipality and property reference.","List the owner’s current property obligations and the business costs separately.","Verify the proposed use and any applicable lodging registration documents with the appropriate authority."]],
        ["Compare by decision criteria, not by a headline price","For a hypothetical example, a buyer comparing two municipalities may require reliable year-round access and a particular operating arrangement. Score each verified condition as 'met', 'unconfirmed' or 'not met'. An unconfirmed zoning or service requirement should stay open until the responsible authority provides a response. Use that shortlist to review the hotel and motel acquisition guides and contact the team for current availability."],
      ]},
      fr:{slug:"hotels-motels-laurentides",title:"Hôtels et motels à vendre dans les Laurentides",intro:"Explorez les établissements d’hébergement publiés de municipalités vérifiées des Laurentides, dont Sainte-Adèle, Saint-Sauveur et Mont-Tremblant lorsque des annonces sont disponibles.",sections:[
        ["Intégrez la municipalité à votre comparaison","Pour évaluer des établissements dans les Laurentides, relevez la municipalité précise, l’adresse vérifiée, les accès, les services et la distance aux lieux importants pour votre projet. Le portrait régional donne un contexte utile, mais les conditions locales varient selon l’immeuble. Comparez un hôtel ou un motel aux autres possibilités immobilières d’après vos besoins plutôt que de présumer que tous les secteurs touristiques sont équivalents."],
        ["Distinguez les obligations de l’immeuble de celles de l’exploitation","Préparez une grille uniforme pour les comptes de taxes municipales, les services publics, les contrats d’entretien saisonnier, les états d’exploitation disponibles et les travaux prévus. Pour chaque bien, distinguez les frais qui incomberaient au propriétaire de ceux qui dépendent de l’exploitant. Demandez des factures récentes et signalez les renseignements manquants plutôt que d’utiliser des moyennes régionales.",["Inscrivez la municipalité et la référence de l’annonce.","Séparez les obligations actuelles du propriétaire des coûts de l’entreprise.","Vérifiez l’usage envisagé et les documents d’enregistrement applicables auprès de l’autorité compétente."]],
        ["Présélectionnez selon des critères de décision","Exemple hypothétique : un acheteur qui compare deux municipalités exige un accès fiable toute l’année et un mode d’exploitation précis. Classez chaque condition vérifiée comme « satisfaite », « non confirmée » ou « non satisfaite ». Une condition d’urbanisme ou de services non confirmée doit rester en suspens jusqu’à une réponse de l’autorité responsable. Utilisez cette présélection pour lire les guides d’acquisition et communiquer avec l’équipe au sujet des disponibilités."],
      ]},
      zh:{slug:"laurentians-hotels-motels",title:"劳伦琴地区待售酒店与汽车旅馆",intro:"查看劳伦琴行政区内已核实市镇的住宿物业；具体房源可能位于圣阿黛尔、圣索沃尔、蒙特朗布朗等市场，以实时发布房源为准。",sections:[
        ["把所在市镇纳入比较范围","在劳伦琴地区比较住宿物业时，记录具体市镇、已核实地址、出入口、公共服务条件，以及到自身项目所需要的地点的距离。政府公布的区域概况可以作为背景，但不同物业的实际条件并不相同。应依据自己的计划将酒店或汽车旅馆与其他地产机会进行比较，而不是认定所有旅游地区都可以互相替代。"],
        ["分开物业责任与企业经营成本","采用统一表格核对市政税单、公共服务安排、季节性维护合同、可提供的经营报表及拟进行的维修。针对每个候选物业识别哪些费用随产权转移，哪些取决于经营方；要求提供近期发票，对缺项注明待核实，不用地区平均值代替物业数据。",["记录市镇及房源编号。","将业主承担的现有物业义务与经营费用分栏。","向相关主管部门核实拟定用途及适用的住宿登记文件。"]],
        ["按照决策条件筛选房源","举例来说，比较两个市镇的买方可能要求全年可靠的出入条件，以及特定的经营安排。将每项已核实的条件标为符合、待确认或不符合。规划用途及公共服务等条件如尚未查明，应保持待确认状态，直到主管部门回应。根据筛出的清单继续阅读酒店及汽车旅馆收购指南，并向团队查询最新房源状态。"],
      ]},
    },
  },
  {
    id:'commercial-land',intent:'buy-commercial-land-in-quebec',sector:'land',kind:'collection',
    inventory:{selection:'commercial-land',minimum:1},related:['commercial-building','income-properties'],resources:['terrain-branchement','vendre-terrain-etudes'],sources:['zoning'],enquiry:'land',existingCategory:'land',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'commercial-land-for-sale',title:'Commercial land for sale in Québec',intro:'Browse land listings with an advertised commercial zoning component, including mixed zones. Ask the municipality about your specific project before relying on a listing label.',sections:[
        ['Start with your proposed use', 'Send the lot number, intended activity, approximate footprint and access needs to the municipal planning service. Ask for the applicable zone and written guidance on entrances, parking, setbacks and commercial deliveries. Keep the listing description beside the official response for comparison.'],
        ['Cost the connections and access', 'Identify who controls the entrance, where utilities stop, and how far a connection would have to run. Ask whether survey, environmental and servicing records are available. Compare usable area after restrictions rather than total lot size alone.'],
      ]},
      fr:{slug:'terrains-commerciaux-a-vendre',title:'Terrains commerciaux à vendre au Québec',intro:'Consultez les terrains dont le zonage annoncé comporte un volet commercial, y compris les zones mixtes. Faites confirmer votre projet par la municipalité.',sections:[
        ['Commencez par définir l’usage projeté', 'Transmettez au service d’urbanisme le numéro de lot, l’activité, l’emprise et les accès voulus. Demandez la zone applicable et des précisions écrites sur les entrées, le stationnement, les marges et les livraisons. Comparez la réponse officielle à ce que dit l’annonce.'],
        ['Chiffrez les accès et les raccordements', 'Vérifiez qui contrôle l’entrée, jusqu’où se rendent les réseaux et quelle distance il reste à raccorder. Demandez les plans, l’information environnementale et les dossiers de desserte disponibles. Comparez la superficie utilisable une fois les contraintes prises en compte.'],
      ]},
      zh:{slug:'commercial-land-for-sale',title:'魁北克待售商业用地',intro:'查看挂牌分区信息含商业用途的地块，包括混合分区。具体项目能否经营，请向所在市镇确认。',sections:[
        ['先写明拟开展的用途', '向市镇规划部门提供地块编号、经营活动、建筑占地及交通需求，书面核实适用分区以及车辆出入口、停车、退界和送货要求。将官方答复与挂牌介绍逐项对照。'],
        ['估算接入和进出成本', '确认入口由谁管理，公用设施延伸到哪里，尚需接驳多远。索取现有测量图、环境和供给资料。对比扣除限制后真正可用的面积，不只看地块总面积。'],
      ]},
    },
  },
] satisfies CommercialPage[];
