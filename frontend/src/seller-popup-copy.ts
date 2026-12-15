import type {Language} from './seller-copy';
export const sellerPopupCopy:Record<Language,{badge:string;headline:string;description:string;cta:string;support:string;dismiss:string}>={
 en:{badge:'FIRST MONTH FREE',headline:'Selling on your own?',description:'List your property, first month for free.',cta:'List my property for free',support:'No credit card required.',dismiss:'Dismiss seller offer'},
 fr:{badge:'PREMIER MOIS GRATUIT',headline:'Vous vendez sans courtier?',description:'Publiez votre annonce : le premier mois est gratuit.',cta:'Publier mon annonce gratuitement',support:'Aucune carte de crédit requise.',dismiss:'Fermer l’offre de publication'},
 zh:{badge:'首月免费',headline:'打算自己卖房？',description:'发布您的房源，首月免费展示。',cta:'免费发布我的房源',support:'无需信用卡。',dismiss:'关闭房源发布优惠'},
};
