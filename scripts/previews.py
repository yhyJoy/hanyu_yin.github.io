"""Prepare published aggregates and original boundaries for the on-demand cover previews."""
import json
from exhibits import get_data

def export_previews(root):
    def load(stem):
        return get_data(stem+'.json')
    def save(name,data):
        payload = json.dumps(data,ensure_ascii=False,separators=(',',':'))
        (root/'assets'/('preview-'+name+'.js')).write_text('window.HY'+name+'='+payload+';\n',encoding='utf-8')
    aed=load('aed-siting')['scenarios']
    sdg=load('delta-goals')
    net=load('network-routes')
    save('charts',{
        'aed':[x for x in aed if x['sites']==100],
        'activities':load('activity-green')['activities'][:2],
        'green':[x for x in load('green-heart-results')['rows'] if x['quartile']=='Q4'],
        'delta':[next(x for x in sdg['cities'] if x['city']==name) for name in ('Nanjing','Hangzhou')],
        'ranges':sdg['ranges'],
        'types':[x['signs'] for x in load('land-examples')['cases']],
        'flood':load('flood-stages')['metrics'][0],
        'vision':[row[:2] for row in load('vision-stages')['stages']]
    })
    save('regions',{
        'hebei':[{key:o[key] for key in ('path','tone')} for o in load('flood-places')['regions']],
        'delta':{k:[v['path'],*v['center']] for k,v in net['regions'].items()},
        'phases':net['scenarios']['HZ'][0]
    })
