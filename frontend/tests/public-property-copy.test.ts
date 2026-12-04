import {expect,it} from 'vitest';
import {publicListingCopy,publicPropertyDescription,publicPropertyFeatures} from '../src/lib/public-property-copy';

it.each([
 ['A bright condo. Condo fees: $420 per month. Two balconies.','A bright condo. Two balconies.'],
 ['Motel de 17 chambres. Évaluation municipale : 937 300 $. Taxes annuelles : 14 638 $. Grand stationnement.','Motel de 17 chambres. Grand stationnement.'],
 ['17间客房。市政估值937300加元。年度税费14638加元。带大型停车场。','17间客房。带大型停车场。'],
])('removes cost and assessment sentences while retaining property facts', (source,expected)=>{
 expect(publicPropertyDescription(source)).toBe(expected);
});

it('filters multilingual financial parameters without altering source records or asking prices',()=>{
 const features=[{key:'assessment',label:{en:'Municipal assessment',fr:'Évaluation municipale',zh:'市政估值'},value:{en:'$900,000',fr:'900 000 $',zh:'900000加元'}},{key:'year',label:{en:'Year built',fr:'Année',zh:'建造年份'},value:{en:'1986',fr:'1986',zh:'1986'}}];
 expect(publicPropertyFeatures(features)).toEqual([features[1]]);
 const original={price:1180000,description:'Motel with 17 rooms. Annual taxes are $14,638.',features};
 const result=publicListingCopy(original);
 expect(result.price).toBe(1180000);expect(result.description).toBe('Motel with 17 rooms.');
 expect(original.features).toHaveLength(2);expect(original.description).toContain('$14,638');
});
