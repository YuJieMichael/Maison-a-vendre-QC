import type {Language} from './seller-copy';

export const propertyActionCopy = {
  fr: {view:'Demander une visite', privateView:'Demander une visite privée', landView:'Demander une visite du terrain', question:'Poser une question', interested:'Cette propriété vous intéresse ?', inPerson:'Visitez-la en personne.', business:'Découvrez les lieux en personne.', land:'Découvrez le terrain sur place.', footnote:'Aucun compte nécessaire. Notre équipe vous contactera pour confirmer le créneau souhaité.', final:'Envie de découvrir les lieux ?', finalDetail:'Organisez une visite pour voir si cette propriété correspond à votre projet.', confidentialPrice:'Prix sur demande'},
  en: {view:'Request a viewing', privateView:'Request a private viewing', landView:'Request a site visit', question:'Ask a question', interested:'Interested in this property?', inPerson:'See it in person.', business:'See the premises in person.', land:'Explore the site in person.', footnote:'No account required. Our team will contact you to confirm a viewing time.', final:'Would you like a closer look?', finalDetail:'Request a visit to find out if this property is right for you.', confidentialPrice:'Price on request'},
  zh: {view:'预约看房', privateView:'预约私下参观', landView:'预约实地看地', question:'咨询房源', interested:'对这处房源感兴趣？', inPerson:'亲自去看看。', business:'实地了解经营场所。', land:'实地了解这块土地。', footnote:'无需注册。团队会与您联系并确认参观时间。', final:'想进一步了解吗？', finalDetail:'预约实地参观，看看这里是否符合您的需求。', confidentialPrice:'价格请咨询'},
};

export const viewingPlacements = ['top', 'sidebar', 'mobile', 'final'] as const;
export type ViewingPlacement = typeof viewingPlacements[number];

export function viewingKind(type?: string) {
  if (type === 'land') return 'landView';
  if (type === 'hotel-motel' || type === 'daycare' || type === 'business' || type === 'commercial') return 'privateView';
  return 'view';
}

export function viewingLabel(lang: Language, type?: string) {
  return propertyActionCopy[lang][viewingKind(type)];
}

export function propertyEnquiryHref(reference: string, intent: 'viewing' | 'question', placement: ViewingPlacement, rental = false) {
  const query = new URLSearchParams({listing: reference, intent, placement});
  if (rental) query.set('transaction', 'rent');
  return '#acheter?' + query.toString();
}
