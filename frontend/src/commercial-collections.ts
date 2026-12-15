import type {CommercialPage} from './commercial-content-types.ts';

export const commercialCollections = [
  {
    id:'commercial-hub',intent:'explore-quebec-commercial-acquisitions',sector:'all',kind:'hub',
    related:['hotels-for-sale','motels-for-sale','restaurants-for-sale','daycare-acquisition','business-records','commercial-building','income-properties','commercial-land','selling-commercial'],
    resources:['local-commercial-loyer-additionnel'],sources:['purchase'],updated:'2026-12-15',review:'editorial-ready',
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
    inventory:{selection:'hotels',minimum:1},related:['hotel-acquisition','laurentides-lodging','motels-for-sale'],resources:['vendre-hotel-chambres'],sources:['lodging'],enquiry:'hotel-motel',existingCategory:'hotel-motel',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'hotels-for-sale',title:'Hotels for sale in Québec',intro:'Browse Québec sale listings explicitly identified as hotels and compare what each property includes.',sections:[
        ['Compare the rooms you can actually sell', 'Ask for a room list showing room type, availability and units taken out of service. Reconcile the room list with booking exports from the same month. A large room count tells you little if a block of rooms needs work or is committed to a separate agreement.'],
        ['Separate rooms from other operations', 'Request a breakdown of accommodation, food service, events and other revenue, where present. Ask how shared staff and maintenance costs are allocated. Confirm the transaction scope before comparing a hotel with its building to an operating business in leased premises.'],
      ]},
      fr:{slug:'hotels-a-vendre',title:'Hôtels à vendre au Québec',intro:'Consultez les annonces de vente au Québec qui identifient explicitement l’établissement comme un hôtel.',sections:[
        ['Comparez les chambres réellement disponibles', 'Demandez la liste des chambres, leur catégorie et les chambres hors service. Rapprochez-la de l’export des réservations du même mois. Un grand nombre de chambres est peu révélateur si une aile doit être rénovée ou fait l’objet d’une entente distincte.'],
        ['Isolez l’hébergement des autres activités', 'Demandez une ventilation des revenus de chambres, de restauration et d’événements, s’il y a lieu. Vérifiez la répartition du personnel et de l’entretien partagés. Confirmez ce qui est compris avant de comparer un hôtel vendu avec son immeuble à une entreprise exploitée dans un local loué.'],
      ]},
      zh:{slug:'hotels-for-sale',title:'魁北克待售酒店',intro:'查看明确标为酒店的魁北克出售房源，并核对每笔交易所含的物业与经营资产。',sections:[
        ['比较真正可售的客房', '索取客房清单，标明房型、可用状态和暂停使用的房间，再与同月订房报表核对。如果部分客房待修，或已另有包房安排，仅看客房总数容易误判。'],
        ['将住宿与其他业务分开', '如有餐饮、活动等业务，请分别核对其营收，并问清人员和维修成本如何分摊。将含楼宇产权的交易与租用场地经营的酒店分开比较。'],
      ]},
    },
  },
  {
    id:'motels-for-sale',intent:'buy-motel-in-quebec',sector:'hotel-motel',kind:'collection',
    inventory:{selection:'motels',minimum:1},related:['motel-evaluation','hotels-for-sale','laurentides-lodging'],resources:['motel-nuitees'],sources:['lodging'],enquiry:'hotel-motel',existingCategory:'hotel-motel',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'motels-for-sale',title:'Motels for sale in Québec',intro:'Browse Québec sale listings with a verified motel category and compare the site as well as the rooms.',sections:[
        ['Walk the same route as a guest', 'Check the approach from both directions, parking for different vehicle sizes and the route from each stall to the room. Ask which surfaces need work before winter. Check the service and delivery route separately from guest access.'],
        ['Check what changes in the off-season', 'Compare sold room-nights for matching months across two years. Request records of temporary closures, unheated wings and discounted long stays so you can tell which changes came from pricing, demand or fewer rooms in service.'],
      ]},
      fr:{slug:'motels-a-vendre',title:'Motels à vendre au Québec',intro:'Consultez les annonces classées comme motels et comparez les accès, le terrain et les chambres.',sections:[
        ['Refaites le trajet d’un client', 'Vérifiez l’arrivée dans les deux sens de circulation, les cases adaptées aux différents véhicules et le trajet jusqu’aux chambres. Repérez les surfaces à réparer avant l’hiver. Distinguez la circulation des clients de celle des fournisseurs.'],
        ['Examinez la basse saison séparément', 'Comparez les nuitées vendues pour les mêmes mois sur deux ans. Demandez les dates de fermeture, les ailes non chauffées et les séjours prolongés à tarif réduit pour distinguer les variations de prix, de demande et de disponibilité.'],
      ]},
      zh:{slug:'motels-for-sale',title:'魁北克待售汽车旅馆',intro:'查看明确归类为汽车旅馆的出售房源，比较地块、车辆出入口与客房条件。',sections:[
        ['按住客的路线走一遍', '从道路两个方向试走入口，查看不同车型的车位及停车后到客房的路线。确认哪些路面要在入冬前整修，并另看送货及维修车辆的通道。'],
        ['单独核查淡季', '对比两年中同月的售出间夜。索取临时关闭、停暖区域及优惠长住记录，以区分房价、需求和可售房量分别带来的变化。'],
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
    inventory:{selection:'laurentides-lodging',minimum:3},related:['hotels-for-sale','motels-for-sale','motel-evaluation'],sources:['laurentides','lodging'],enquiry:'hotel-motel',existingCategory:'hotel-motel',updated:'2026-12-15',review:'editorial-ready',
    editions:{
      en:{slug:'laurentians-hotels-motels',title:'Hotels and motels for sale in the Laurentians',intro:'Compare published lodging listings in verified Laurentians municipalities, including the Sainte-Adèle, Saint-Sauveur and Mont-Tremblant markets where inventory is available.',sections:[
        ['Compare access in different seasons', 'Visit the property or request a winter access plan. Check where snow can be stored, whether delivery and guest parking can coexist, and how the property is reached from the main road. Put these costs and obligations beside the room performance record.'],
        ['Read demand month by month', 'Ask for separate monthly records of reservations and out-of-service rooms. Compare holiday and non-holiday weeks before treating high-season sales as representative. Check the address with the municipality when evaluating a proposed change in use.'],
      ]},
      fr:{slug:'hotels-motels-laurentides',title:'Hôtels et motels à vendre dans les Laurentides',intro:'Comparez les annonces d’hébergement de municipalités des Laurentides, dont Sainte-Adèle, Saint-Sauveur et Mont-Tremblant selon les disponibilités.',sections:[
        ['Examinez l’accès selon la saison', 'Visitez l’établissement ou demandez le plan d’accès hivernal. Vérifiez l’espace de dépôt de neige, la circulation des livraisons et des clients et l’accès depuis la route principale. Rapprochez les coûts et obligations d’entretien des résultats de l’hébergement.'],
        ['Lisez la demande mois par mois', 'Demandez les relevés mensuels des réservations et des chambres hors service. Comparez les semaines de vacances et les semaines ordinaires avant d’extrapoler les ventes de haute saison. Vérifiez l’adresse auprès de la municipalité si vous envisagez un changement d’usage.'],
      ]},
      zh:{slug:'laurentians-hotels-motels',title:'劳伦琴地区待售酒店与汽车旅馆',intro:'比较魁北克劳伦琴地区已发布的住宿物业，实际房源可能位于圣阿黛尔、圣索沃尔及蒙特朗布朗等城市。',sections:[
        ['按季节核查出入条件', '实地考察或索取冬季交通安排，查看积雪堆放空间、送货与住客停车是否冲突，以及主路进场是否方便。把相关维护费用和责任列在客房经营记录旁。'],
        ['逐月比较住宿需求', '索取各月订房与停售房间的独立记录。高峰期的销售不能直接外推，先对照假日与平日数据。拟改变物业用途时，向所在市镇按地址核实。'],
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
