# 서버 규칙을 만든다: mirinae2/database.rules.json 에 RIFTARC 새 기능의 규칙을 더해 다시 쓴다. python tools/rules.py
import json,os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','mirinae2','database.rules.json')
R=json.load(open(P,encoding='utf8'));r=R['rules']
ADM="(auth.token.email === 'raidmaster@mirinae-raid.game' || auth.token.email === 'nam@mirinae-raid.game')"
IN="auth != null";ME=IN+" && auth.uid === $uid"
MINE="newData.child('id').isString() && auth.token.email === newData.child('id').val() + '@mirinae-raid.game'"
NOBAN="!root.child('ban').child(auth.uid).exists()"
GAMES='neon-ninja|ashen-crown|mirinae-raid|mirinae2|noeul-racing|skybase|sullae-run|nyang-suspect|kkeutmal|black-ward|backrooms|stunt-bike|hanjul'
ISG=f"$g.matches(/^({GAMES}|matevio)$/)"
def txt(f,n): return f"newData.child('{f}').isString() && newData.child('{f}').val().length >= 1 && newData.child('{f}').val().length <= {n}"
WK="(now - 313200000 - (now - 313200000) % 604800000) / 604800000"
SS="(now - 313200000 - (now - 313200000) % 2419200000) / 2419200000"
# 내 공개 기록: 경험치는 20초에 600까지만 오른다
r['arc']={'.read':IN,'$uid':{'.write':ME,'.validate':MINE+" && newData.child('t').val() === now && newData.child('xp').isNumber() && newData.child('ac').isNumber() && newData.child('ac').val() <= 200 && (data.exists() ? (newData.child('xp').val() >= data.child('xp').val() && newData.child('xp').val() <= data.child('xp').val() + 600 && now - data.child('t').val() >= 20000) : newData.child('xp').val() <= 3000)",
 'id':{'.validate':'true'},'xp':{'.validate':'true'},'ac':{'.validate':'true'},'t':{'.validate':'true'},'n':{'.validate':'newData.isNumber()'},'m':{'.validate':'newData.isNumber()'},'$o':{'.validate':'false'}}}
r['arcp']={'$uid':{'.write':ME,'.validate':"newData.child('t').val() === now && (!data.exists() || now - data.child('t').val() >= 60000)"}}
# 플레이 횟수: 방금 arcp 에 적은 사람만 1 올릴 수 있다
r['stat']={'.read':'true','$g':{'.write':IN+f" && {ISG} && newData.exists() && newData.child('u').val() === auth.uid && newData.child('t').val() === now && newData.child('n').val() === (data.exists() ? data.child('n').val() + 1 : 1) && newData.child('k').val() === {WK} && newData.child('w').val() === (data.child('k').val() === newData.child('k').val() ? data.child('w').val() + 1 : 1) && root.child('arcp').child(auth.uid).child('g').val() === $g && now - root.child('arcp').child(auth.uid).child('t').val() < 30000 && (data.child('u').val() !== auth.uid || now - data.child('t').val() >= 30000)"}}
# 랭킹: a 전체, w0·w1 주간(번갈아), s0·s1 시즌(번갈아). 지난 주와 지난 시즌은 다음다음 번에 덮일 때까지 남는다
SLOT=f"(($p === 'a' && newData.child('k').val() === 0) || ($p === 'w0' && newData.child('k').val() === {WK} && newData.child('k').val() % 2 === 0) || ($p === 'w1' && newData.child('k').val() === {WK} && newData.child('k').val() % 2 === 1) || ($p === 's0' && newData.child('k').val() === {SS} && newData.child('k').val() % 2 === 0) || ($p === 's1' && newData.child('k').val() === {SS} && newData.child('k').val() % 2 === 1))"
V="newData.child('v').val()";SAME="(data.child('k').val() === newData.child('k').val() ? data.child('v').val() : 0)"
SCORE=f"(($g === '_xp' && {V} <= root.child('arc').child($uid).child('xp').val()) || ($g === 'kkeutmal' && {V} <= 500) || ($g === 'noeul-racing' && {V} <= 6000) || ($g === 'neon-ninja' && {V} <= 20000) || ($g === 'stunt-bike' && {V} <= 100000) || ($g.matches(/^(black-ward|backrooms|hanjul)$/) && {V} <= 10000) || ($g.matches(/^(ashen-crown|mirinae-raid|mirinae2|skybase|sullae-run|nyang-suspect)$/) && {V} <= {SAME} + 3000 && {V} <= 9000000))"
r['rank']={'$p':{'$g':{'.read':'true','.indexOn':['q'],'$uid':{'.write':ME,'.validate':MINE+f" && newData.child('t').val() === now && newData.child('v').isNumber() && {V} >= 1 && newData.child('q').val() === newData.child('k').val() * 10000000 + {V} && {SLOT} && {SCORE} && {V} > {SAME} && (!data.exists() || now - data.child('t').val() >= 8000)"}}}}
# 별점과 리뷰: 한 게임에 한 사람 하나. n 은 신고 수
REP="newData.child('n').val() === data.child('n').val() + 1"
r['rev']={'.read':'true','$g':{'$uid':{'.write':IN+f" && ({ADM} || (auth.uid === $uid && (!newData.exists() || {NOBAN})))",'.validate':f"{ISG} && newData.child('id').isString() && newData.child('s').isNumber() && newData.child('s').val() >= 1 && newData.child('s').val() <= 5 && newData.child('s').val() % 1 === 0 && newData.child('n').isNumber() && (!newData.child('x').exists() || newData.child('x').isString() && newData.child('x').val().length <= 300) && ({ADM} || ({MINE} && root.child('arc').child(auth.uid).exists() && newData.child('t').val() === now && newData.child('n').val() === (data.exists() ? data.child('n').val() : 0)))",
 'n':{'.write':IN+f" && auth.uid !== $uid && data.exists() && newData.val() === data.val() + 1 && now - root.child('rep').child('rev').child($g + ':' + $uid).child(auth.uid).val() < 30000 && root.child('repd').child(auth.uid).child('rev:' + $g + ':' + $uid).val() !== true"}}}}
del r['rev']['$g']['$uid']['n']
def item(extra,maxx):
    return {'.read':'true','.indexOn':['t','u','g','p'],'$id':{'.write':IN+f" && ({ADM} || (!data.exists() && newData.child('u').val() === auth.uid && {NOBAN}) || (data.child('u').val() === auth.uid && !newData.exists()))",
     '.validate':f"{ADM} || ({MINE} && newData.child('u').val() === auth.uid && newData.child('t').val() === now && newData.child('n').val() === 0 && {txt('x',maxx)} && {extra} && root.child('arc').child(auth.uid).exists() && root.child('wt').child(auth.uid).child('p').val() === $id && now - root.child('wt').child(auth.uid).child('t').val() < 30000)"}}
r['post']=item(f"newData.child('g').val().matches(/^({GAMES}|matevio|all)$/) && newData.child('c').val().matches(/^(tip|talk|ask)$/) && {txt('ti',60)}",2000)
r['cmt']=item("newData.child('p').isString() && root.child('post').child(newData.child('p').val()).exists()",400)
# 글을 쓰기 전에 적는 표: 20초에 하나만 쓸 수 있게 한다
r['wt']={'$uid':{'.write':ME,'.validate':"newData.child('t').val() === now && newData.child('p').isString() && (!data.exists() || now - data.child('t').val() >= 20000)"}}
# 신고: 누가 신고했는지는 관리자만 본다. 신고 수(repn)는 한 사람이 한 번만 올린다. 관리자가 살리면 큰 음수로 바꾼다
r['rep']={'.read':IN+" && "+ADM,'$k':{'$u':{'.write':IN+f" && ({ADM} || (auth.uid === $u && !data.exists() && newData.val() === now && {NOBAN} && root.child('arc').child(auth.uid).exists() && newData.parent().parent().parent().child('repn').child($k).child('n').val() === (root.child('repn').child($k).exists() ? root.child('repn').child($k).child('n').val() : 0) + 1))"}}}
r['repn']={'.read':'true','$k':{'.write':IN+f" && ({ADM} || (newData.child('n').val() === (data.exists() ? data.child('n').val() : 0) + 1 && newData.child('u').val() === auth.uid && !root.child('rep').child($k).child(auth.uid).exists() && newData.parent().parent().child('rep').child($k).child(auth.uid).val() === now))"}}
r['notice']={'.read':'true','.indexOn':['t'],'$id':{'.write':IN+" && "+ADM,'.validate':f"{txt('ti',80)} && {txt('x',3000)} && newData.child('t').isNumber()"}}
r['ban']={'.read':IN+" && "+ADM,'$uid':{'.read':ME,'.write':IN+" && "+ADM}}
FR="root.child('friends').child($uid).child(auth.uid).child('s').val() >= 1"
r['on']={'$uid':{'.read':IN+f" && (auth.uid === $uid || {FR})",'.write':ME,'.validate':"newData.child('t').val() === now && newData.child('g').isString() && newData.child('g').val().length <= 20"}}
r['inv']={'$uid':{'.read':ME,'$f':{'.write':IN+" && ((auth.uid === $uid && !newData.exists()) || (auth.uid === $f && (!newData.exists() || root.child('friends').child($uid).child($f).child('s').val() >= 1)))",'.validate':MINE+f" && newData.child('t').val() === now && newData.child('g').val().matches(/^({GAMES})$/) && (!newData.child('c').exists() || newData.child('c').isString() && newData.child('c').val().matches(/^[0-9A-Za-z]{{1,8}}$/)) && (!data.exists() || now - data.child('t').val() >= 10000)"}}}
json.dump(R,open(P,'w',encoding='utf8',newline='\n'),ensure_ascii=False,indent=2);print('규칙',len(json.dumps(R)),'글자')
