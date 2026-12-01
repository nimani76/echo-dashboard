import json, pathlib, urllib.request, urllib.parse, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from zoneinfo import ZoneInfo
path=pathlib.Path("news.json")
try: old=json.loads(path.read_text(encoding="utf-8"))
except (OSError, ValueError): old={}
queries={"IT":"IT OR AI OR テクノロジー OR 半導体 OR セキュリティ when:7d","VR":"VR OR XR OR VRChat OR Meta Quest OR SteamVR when:7d"}
categories={k:v for k,v in old.get("categories",{}).items() if k in queries}
success=0
for category, query in queries.items():
    url="https://news.google.com/rss"+("/search?q="+urllib.parse.quote(query)+"&" if query else "?")+"hl=ja&gl=JP&ceid=JP:ja"
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"EchoDashboard/1.0"})
        with urllib.request.urlopen(req,timeout=20) as response:
            root=ET.fromstring(response.read())
        items=[]
        for item in root.findall("./channel/item")[:12]:
            date=item.findtext("pubDate","")
            try: date=parsedate_to_datetime(date).astimezone(ZoneInfo("Asia/Tokyo")).strftime("%m/%d %H:%M")
            except (ValueError,TypeError): pass
            items.append({"title":item.findtext("title",""),"link":item.findtext("link",""),"source":item.findtext("source",""),"date":date})
        if items:
            categories[category]=items
            success+=1
    except Exception as error:
        print(category,error)
if not success: raise SystemExit("All feeds failed")
path.write_text(json.dumps({"updated":datetime.now(timezone.utc).isoformat(),"categories":categories},ensure_ascii=False,indent=2),encoding="utf-8")
