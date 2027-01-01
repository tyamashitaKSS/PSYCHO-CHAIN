'use strict';
const kogaGuardRules='番犬の札にブロック＋2（強化後＋3）。\n札1枚につき、命令前に1回発動。\n「強撃解放」が手札にあればさらに＋2。\n重複せず、強化版を優先。';
const echoRule='このターン、ブロックで防いだ分だけ攻撃してきた敵に反撃します。';
const glossary={
 'すり替え':'《仕込み》などで回数を増やせます。勝負開始時にめくった2枚目やヒット直後の札を、手札の数字札と交換できます。手札を選ぶと交換後の合計を確認できます。確定で1回消費し、取消は無料です。21を超えたときも、バースト確定前なら交換できます。',
 '予約':'起動札を使ったら光る手札を演奏順に選び、2曲以上で「まとめて演奏」。金色の↗は次にクレッシェンドが発動する札、水色はその他の候補です。1曲目に前奏があれば本奏と選べます。「手動へ」で取り消せます。記録を3以上から1ずつ伸ばすたびラストコードの追撃＋2。毎ターン最初の2回は各4ブロック。',
 '空白':'予約の途中で届く攻撃の支払額を指定します。選曲を優先し、届かなければ直前で停止。',
 '反響':echoRule+'12ブロックで8防ぐと威力8、残りの4で次の攻撃も防げます。後から得たブロックも対象です。反響を重ねても1発につき1回だけです。',
 '熱狂':'開始時3、手札を1枚使うたびに＋1。最大6で次ターンに持ち越す。3以上で曲が自動的に本奏になる。軽減や無料化でも増える。',
 '本奏':'熱狂3以上なら曲が自動で強化される。通常と同じエネルギーで熱狂3を使い、使用後に1戻る。「温存」で次の1枚だけ通常にできる。',
 'ラストコード':'本奏2回で解禁、5回で最大になる全体攻撃。第2層で威力2倍、第3層で3倍。発動後は回数のみ0に戻り、熱狂とエネルギーは残る。',
 'デッキ応援':'デッキに入れるだけで戦闘開始時から有効。同名の強化は2枚まで。系統ごとに別名3種・5種で追加効果。複数系統が同時発動する。',
 '速弾き':'攻撃を重ねる系統。3種で毎ターン3枚目の攻撃後に1枚引き、5種でその札のコストを今ターンだけ1下げる。',
 '大曲':'大曲と書かれた攻撃。大曲セット3種で毎ターン最初の大曲の本奏に全体12ダメージが加わり、5種で熱狂が1戻る。',
 '軽い攻撃':'元のコストが0または1の攻撃札。軽減して使った大曲は対象外。',
 '防御札':'ブロックを得るスキルとパワー。攻撃しながらブロックを得る曲は含まない。',
 'クレッシェンド':'攻撃に3コスト以上を払い、そのターンの攻撃の最高支払額を更新すると発動。実際に払ったコストの1.5倍のエネルギーを回復（小数点以下切り捨て）。',
 '合いの手':'対応札があれば記録更新の直後、元1～2コストの攻撃を1枚無料で挟めます。声援＋2。次の大曲でも声援を温存します。毎ターン最初の大曲での温存時に6ブロック。シオンはカードを使うたび、影の護り → 選曲 → 声援の順に1＋熱狂の数だけ発動。次の拍はターンをまたいで持ち越します。',
 '影の護り':'シオンの合いの手の1拍目。敏捷に関係なくブロックを得ます。毎ターン2回まで。同じターンのクレッシェンド5回目から3回目が解禁されます。上限に達しても拍は進みます。',
 '選曲':'回復後のエネルギーでクレッシェンドを発動できる攻撃のうち、支払額が最小の1枚を山札から手札へ。自動で使用はしません。',
 '声援':'次の攻撃の各打を強化。合いの手と次の大曲で温存し、その後の攻撃で解放。シオンの3拍目には1枚引きます。選曲の成否には関係しません。',
 'メガーロス！':'神器を3種類錬成すると自動発動。錬成数が1以下になると解除。発動中は雷を使うたびにライトニング5が発動。',
 '威光':'神器が手札にあるだけで効果を発揮します。カードを使う必要はなく、手札を離れると威光は失われます。',
 '錬成':'神器を作成し手札に加える。初期状態では3種類まで保留できる。3種類錬成すると「メガーロス！」になる。',
 '神器':'手札にある間は「錬成」と表示され、使用すると廃棄されます。重複錬成時は原則として使用時の効果だけが発動します。',
 '帯電':'次に使う雷攻撃カードの全ヒットに帯電の数値を加算する。帯電はカード1枚につき1回だけ全て消費する。雷を使うと帯電1を得る。獲得量の記載がある場合はその数値だけ得る。ターンをまたいで持ち越せる。',
 'ライトニング':'ランダムな敵1体に数字分の固定ダメージ。ライトニング7なら1回につき7ダメージ。カードの使用回数には含まれない。',
 霊体化:'通常攻撃・貫通・必殺技・効果を含む全ダメージが1回につき最大1になります。傷は蓄積しますが、霊体化中は傷による撃破が無効です。装置は対象外です。',
 エセリアル:'ターン終了時に手札に残っていると、保留していても廃棄されます。先に捨て札に送れば廃棄されません。',
 共鳴:'演者を交代すると1増加。5で合体技を保留し、2エネルギーと共鳴5で発動します。',
 呼応:'毎ターン最初の交代で8ブロックを得て、1枚引きます。前ターンの最後の演者も判定に含めます。',
 掛け合い:'交代時に待機中の効果を発動。待機がなければ交代先のカードの掛け合いを即発動し、次に持ち越しません。毎ターン最初の掛け合いで2ブロックを得ます。共演と合体技を挟んでも維持します。',
 独奏:'直前と同じ演者で独奏付きカードを使うと追加効果が発動し、その演者が追奏を1得ます。',
 追奏:'戦闘中は持ち越し。相方の直接攻撃で全消費し、1につき基本2ダメージ。全体攻撃は各敵に、多段でも1回だけ追撃。二重奏と攻撃型の合体技は二人分を消費します。',
 音紋:'起爆するまで残ります。自分の音紋1個につき3ダメージ。',
 スキル:'ブロック、強化、ドロー、物体や氷弾の生成などを行うカードです。攻撃カードを指定する効果の対象にはなりません。',
 保留枚数:'手札に保留した氷弾の数です。合成氷塊も1枚として数えます。',
 持越:'通常は消えるブロックの一部を、次のターン開始時にも残します。半分の場合は端数を切り捨てます。',
 反撃:'敵の攻撃に応じてダメージを返します。夜刀は抜刀反撃で反撃できます。',
 無明一閃:'12ブロックを得て、次の攻撃を受けた後に大居合で反撃します。',
 天眼開放:'属性を問わず死線を2本、強化後は3本まで切断します。',
 大居合:'次の1ヒットを受けた後、'+combatRules.iaiBase*combatRules.voidScale+'ダメージ。陰'+combatRules.voidNeed+'以上で'+combatRules.iaiBoost*combatRules.voidScale+'ダメージ。',
 継続ダメージ:'敵の行動直前に発生するダメージ。拘束によるダメージは敵のブロックを無視します。',
 生成:'戦闘中だけ使えるカードを追加します。物体も氷弾も手札に加わります。',
 即席防壁:'物体を1枚廃棄し、基本ブロックに物体の攻撃力を加えた分のブロックを得ます。投擲の強化も加算されます。物体のコストは不要です。',
 ブロック:'受けるダメージを数値分だけ肩代わりします。残りは原則、次の自分のターン開始時に消えます。',
 ブロック無視:'ブロックを減らさず、直接HPを削ります。装甲破壊の条件は満たせません。',
 エネルギー:'カードを使うための資源。毎ターン基本3に戻り、余りは持ち越せません。',
 コスト:'カードの使用に必要なエネルギー。左上の数字が現在の消費量です。',
 Xコスト:'使用時の残りエネルギーをすべて支払います。支払った数がXになります。エネルギーが0でも使えます。',
 時間加速:'カードの効果で山札から引いたその1枚だけ、このターン中は矢印の右のコストになります。初手・ターン開始時・異常物品によるドローは対象外です。',
 ドロー:'山札から手札にカードを引きます。山札が尽きると捨て札を混ぜて補充します。',
 手札:'通常は上限10枚。氷弾は別に5枚まで保留できます。ターン終了時に保留以外のカードは捨て札に移ります。',
 山札:'ここからカードを引きます。空になると捨て札を混ぜて山札に戻します。',
 捨て札:'使用済みのカード（廃棄・パワーを除く）とターン終了時に保留しなかった手札が移ります。山札を補充するときに再び使えます。',
 廃棄:'この戦闘中、山札の補充に含まれません。デッキに入っていたカードは次の戦闘で戻ります。',
 パワー:'使うとカードが消滅し、戦闘終了まで効果が続きます。発動中の効果はHP下のアイコンで確認できます。次の戦闘ではデッキに戻ります。',
 異常物品:'持っているだけで効果を発揮します。宝箱やイベント、強敵の撃破、ショップなどで入手し、今回のラン中は有効です。',
 物体:'投擲に使うカード。即席防壁で選ぶと、物体の攻撃力が基本ブロックに加算されます。',
 攻撃力:'攻撃の基準となる威力です。物体の場合、投擲の強化を含む攻撃力が即席防壁のブロックにも反映されます。',
 全覚醒:'戦闘終了まで万物支配・絶対拘束・無限鎖槍の3種を獲得。取得済みの覚醒は重複しません。投擲威力＋5。毎ターン最初の2投で無料の物体を1枚ずつ生成。拘束付与量＋2、付与時に3ブロック、拘束ダメージ1.5倍。連射は上限8で次ターンに持ち越し、毎ターン最初の鎖槍はコスト−1。',
 最大投擲威力:'この戦闘で投げた物体の最高威力。投擲強化と拘束中の補正を含み、敵の防御や弱体の影響は受けません。投擲前は0。都市墜落自身の投擲も含みます。',
 墜落威力:'手札の物体を無料で投げた後、最大投擲威力・各敵の拘束・連射数の6倍を合計し、最大の値をもう1回加えます。同値でも加算は1項目です。',
 投擲:'物体のコストを支払い、敵にダメージを与えます。使った物体は廃棄されます。',
 拘束:'敵の行動直前にブロックを無視して拘束値分のダメージを与え、拘束が1減ります。紫の斜線は鎖の共鳴を含む次のダメージです。',
 連射:'鎖槍の発射本数。初期は1本で、発射カード1枚ごとに＋1、最大5本。ほかのカードを挟んでも維持し、ターン終了でリセットします。',
 鎖槍:'威力 × 連射数の連続攻撃。単体攻撃で撃破すると残りは別の敵へ向かいます。縛鎖穿ちは命中先が拘束中なら威力が上がります。',
 命令:'マックスに3つ命令するとコンボが成立。毎ターン最初の成立で6ブロック。残った命令・強撃の蓄積・追撃待機は次ターンに持ち越します。',
 暴走:'HP半分以下または獣化薬や血盟の誓いで、マックスの追加攻撃・傷付与とコンボの威力が戦闘終了まで1.5倍。維持費は血液10になります。',
 維持費:'戦闘開始時に血液7、暴走中は10を得ます。ターン終了時に通常7、暴走中は10を消費。不足分だけHPを失い、その分は血液に変わりません。',
 番犬:'パワー：「番犬の勘」を発動すると戦闘終了まで有効。\n'+kogaGuardRules,
 番犬の勘:'戦闘終了まで続くパワー。\n'+kogaGuardRules,
 特殊コンボ:'攻追強は1コンボ、攻攻追は2コンボ、攻攻攻は3コンボ。最後の命令で技が決まります。攻で2枠保持と連鎖、追で次の連撃の各打に追撃。強は蓄積し、強強強で「強撃解放」を手札に加えます。通常は最後の1枠を保持します。',
 血液:'紅牙がHPを失うと、失った分だけ獲得します。上限は20。自傷でも増え、血液を消費する技に使えます。',
 自傷:'自分のHPを直接消費します。ブロックは減らず、失ったHPは血液になります。',
 獣化:'HPが半分以下になるか、獣化するカードを使うと一部のカードが強化されます。回復しても戦闘終了まで続き、次の戦闘では開始時のHPで再判定します。',
 闘争本能:'このカード自体の自傷は、そのカードの成長に含みません。発動後に自傷でHPを失うたびに1回数えます。進捗はターンをまたぎ、複数枚は個別に成長します。',
 敏捷:'カードで得るブロックが数値分増減します。獲得量の下限は0です。',
 筋力:'戦闘中、攻撃の各ヒットに数値分のダメージを加えます。',
 傷:'敵のHPが傷の値以下になると即座に撃破します。傷はターン経過や傷を参照する攻撃では減りません。HPゲージ左の金色が傷の範囲です。',
 咆哮:'戦闘中、自傷するたびに表示値だけ筋力が上がります。',
 保留:'ターン終了時に捨てず手札に残します。氷弾は通常の手札上限とは別に最大5枚。ターン開始時に1段階成長し、敵へのドラッグで無料発射できます。合成氷塊は成長しません。',
 反転解除:'連撃数が1以上のとき、氷閃剣を手札に加えて極光反転を氷閃剣に戻すことです。自動生成でも発動し、連撃数と最終段の強化は残ります。連撃数が0なら、氷閃剣に戻っても反転解除の効果は発動しません。',
 凍結:'1段階ごとに攻撃の威力が'+combatRules.frostPercent+'％上昇。攻撃ごとに'+combatRules.frostLoss+'減少。上限の'+combatRules.frostLimit+'では砕氷して0に戻ります。連撃はまとめて1回、再演は別の攻撃として数えます。',
 砕氷:'凍結'+combatRules.frostLimit+'で攻撃すると、その攻撃の全ヒットが'+frostMultiplier(combatRules.frostLimit)+'倍になり、凍結が0に戻ります。',
 合成氷塊:'左から2個を合成した氷塊。威力は合計の1.5倍で、これ以上成長しません。',
 残響:'次の攻撃を追加コストなしでもう一度実行します。ターン終了時に消えます。',
 再演:'攻撃の効果をコストを払わずに再実行します。再演した分は攻撃履歴に追加されません。',
 吹雪:cards.blizzard.desc,
 構え:'陰と陽は各'+combatRules.stanceLimit+'まで。上限の間は対応する奥義をターンをまたいで保留し、使用時にそのゲージを0にします。両方が上限なら天地開闢に合体し、使用時に両方を0にします。',
 陰の構え:'防御で獲得。抜刀反撃は陰'+combatRules.iaiNeed+'で'+combatRules.iaiBoost+'、大居合は陰'+combatRules.voidNeed+'で'+combatRules.iaiBoost*combatRules.voidScale+'。足りないときは'+combatRules.iaiBase+'、'+combatRules.iaiBase*combatRules.voidScale+'。',
 陽の構え:'攻撃で獲得。抜刀時に陽'+combatRules.iaiNeed+'以上で'+combatRules.iaiBoost+'ダメージ。不足時は'+combatRules.iaiBase+'ダメージ。',
 '玄月・黒龍護身':'陰'+combatRules.stanceLimit+'で生成。上限の間は次のターンにも保留。'+cards.moonGuard.desc,
 '烈日・白龍一閃':'陽'+combatRules.stanceLimit+'で生成。上限の間は次のターンにも保留。'+cards.sunStrike.desc,
 天地開闢:cards.eclipse.desc+'陰陽がともに上限の間は保留。二刀流・剣舞の対象外。',
 居合:'構えに応じて威力が増す抜刀攻撃。基本威力15以上の単発攻撃の死線を切断。',
 体術:'防御の死線を切断。ダメージは敵のブロックで軽減されます。',
 刀:'基本威力14以下の単発攻撃の死線を切断。二刀流や剣舞の効果が乗ります。',
 二刀流:'この戦闘中、1枚ごとに刀と居合の各攻撃が1ヒット増えます。体術は対象外です。',
 剣舞:'このターン、刀と居合が命中するたびに表示値分のブロックを得ます。',
 抜刀反撃:'次の1ヒットを受けた後、'+combatRules.iaiBase+'ダメージ。陰'+combatRules.iaiNeed+'以上で'+combatRules.iaiBoost+'ダメージ。ブロックを超えた分はHPが減ります。',
 弱体:'受けるダメージが25％増えます。各ヒットで端数を切り捨ててからブロックを引きます。HPの支払いは対象外。数字は残りターン数です。',
 状態異常:'戦闘中だけ存在する妨害カード。捨て札や廃棄の対象にできます。',
 脱力:'攻撃力を各ヒットごとに25％減らします。数字は残りターン数。ブロックや強化でも1ターン経過します。',
 看破:'対象の予告の死線を復元し、山札から引きます。',
 魔眼:'予告に合う攻撃で深紅の死線を1本切断。連撃を1発でも完全防御すると自由死線＋1。敵ごとに3本切断で死点穿ちを保留。',
 死線:'刀・居合・体術の指定に合わせて切断。強化の予告は任意の攻撃で切断可能。予告の死線は毎ターン更新。',
 自由死線:'属性を問わず切断可能。対応する予告の死線があればそちらを優先。切断するまで残り、重複可能。',
 死点穿ち:'基本威力は切断数3で20、5で55、8で145。上限なし。使用時に対象の切断数だけ0に戻します。',
 連撃ブロック:'連撃を1発以上完全に防ぐと、その敵の自由死線を1本露出。'
};
Object.assign(glossary,{抜刀:glossary.居合,

 時間固定:'時間転移で選んだ手札を次ターンまで残し、そのターンは0コストにします。時間加速を持つカードは加速状態になります。氷弾の保留枠は使いません。',周辺探索:'毎ターン開始時に瓦礫を1枚生成します。',
 超再生:'失ったHPを血液に変え、戦闘に勝利するとHPを11回復します。'});
for(const id of ['rock','road','wire','auto','cargo']){
 const c=cards[id];
 glossary[c.name]='物体カード　コスト '+c.cost+' ／ 基本攻撃力 '+c.atk+'。'+c.desc;
}
iceIds.forEach((id,i)=>{
 const c=cards[id],next=cards[iceIds[i+1]];
 glossary[c.name]='Lv.'+(i+1)+'　威力 '+c.ice+'。'+(next?'次のターンに'+next.name+'（威力 '+next.ice+'）へ成長します。':'最大まで成長しています。')+'敵へドラッグで無料発射。';
});

// Elias shares some words with other characters, but their effects differ.
const eliasTerms={
 捨て札:'使い終えた通常の札や、手札・山札から捨てた札が集まる場所。エリアスは毎ターン開始時に山札から3枚捨てます。死者の手記で捨て札からカードを使用するたび、ミラの筋力＋5。',
 蘇生:'通常は毎ターン1回、捨て札のカードを押すと表示コストで使えます。使用後は廃棄されます。',
 フラッシュバック:'捨て札で緑に光るカードを押すと、蘇生より優先して発動します。蘇生回数は消費しません。使用後は廃棄されます。',
 消滅:'この戦闘の間、廃棄の山に移ります。山札を作り直しても戻りません。戦闘が終わるとデッキに戻ります。',
 埋葬:'山札から捨て札に移ったときに発動します。死者の手記があれば、発動するたびにミラの筋力＋5。手札から捨てた場合は発動しません。',
 魂:'3コストの状態異常。手札から使うと5ブロックを得て、ミラの筋力＋1。使用後に廃棄します。「魂の供給」などで廃棄するとミラの筋力＋3。',
 ミラ:'初期筋力5。ターン終了時にランダムな敵1体へ筋力分のダメージ。筋力が10、20、30、50に達すると姿が変わります。強化は戦闘中持続します。',
 ミラの筋力:'ミラの攻撃の基本ダメージ。強化に使うカードは強化後の通常コストを参照し、一時的な割引を除きます。'
};
const steamTerms={
 ブロック獲得:'青い盾。ブロックを得ると、捨て札にあるこの印のカードが自動で発動します。',
 ミラの攻撃:'緑の拳。ミラが攻撃すると、捨て札にあるこの印のカードが自動で発動します。2連鎖目の追撃にも反応します。',
 脱力付与:'紫の折れた剣。敵に脱力を付与すると、捨て札にあるこの印のカードが自動で発動します。脱力は敵の攻撃力を下げます。',
 弱体付与:'赤い割れた盾。敵に弱体を付与すると、捨て札にあるこの印のカードが自動で発動します。弱体は敵が受けるダメージを増やします。',
 捨て札:'使い終えたカードや捨てたカードが集まります。金色に光るときは、蘇生から再利用につながるカードがあります。山札を作り直すときは最後に蘇生した1枚と残留札を残し、配札後に残留札を除く捨て札を3枚まで補充します。',
 蘇生:'通常は毎ターン1回。「双心機関」で回数が増えます。再利用の印がなくても、捨て札の青枠のカードを0コストで選び、手札と同じ効果を発動します。これが1連鎖目になります。カードは捨て札に残り、この連鎖中は再利用されません。',
 ミニガン:'「1×6ダメージ」のように、弾数分だけ同じ敵を攻撃します。「魔弾鋳造炉」は追加攻撃を含む全弾を強化します。',
 武器攻撃:'手札・蘇生・再利用・フラッシュバックで武器が攻撃するたびに1回。全体攻撃やミニガンの連射も1回です。ミラ、パワーの自動砲撃、追加攻撃は数えません。',
 残留:'使うまで捨て札に残る生成札。回収や山札への移動はできず、補充する3枚には含みません。戦闘終了時に消えます。',
 再利用:'捨て札で印の条件を満たすと、矢印の効果が自動で発動します。金色に光るカードを使うと再利用が起きます。1連鎖につき各カード1回。エネルギーも蘇生回数も消費しません。',
 連鎖:'蘇生と再利用で捨て札から使った枚数です。再利用の条件はブロック獲得、ミラの攻撃、脱力付与、弱体付与の4種類。同時なら新しい順で、新たな反応が割り込みます。同じカードは1連鎖につき1回まで。同名でも別々に数えます。',
 埋葬:'「埋葬で」と書かれたカードが山札から捨て札に移ると発動します。手札から捨てても発動しません。埋葬自体はカードの使用枚数や連鎖数に含みません。',
 ミラ:'筋力は通常5から。2連鎖目の効果のあとに一度追撃し、3連鎖目以降は発動後に筋力＋1。強化は戦闘中持続します。',
 フラッシュバック:'今ターン1連鎖以上で捨て札から発動し、使用後に廃棄します。戦闘中に生成札も含めて2枚使うたび、5ブロックを得て、ミラが筋力＋2して追撃します。枚数は次のターンに持ち越します。蘇生回数・連鎖数は変わりません。手札では最大連鎖を参照する2種だけ連鎖が必要です。'
};
// Match longer terms first so 自傷 and 二刀流 stay intact. Skip markup in UI fragments.
const keywords=new RegExp('<[^>]+>|(?:ライトニング|帯電)[0-9０-９]+|'+Object.keys(glossary).sort((a,b)=>b.length-a.length).join('|'),'g');
const eliasKeywords=new RegExp('<[^>]+>|'+Object.keys(eliasTerms).sort((a,b)=>b.length-a.length).join('|')+'|'+keywords.source,'g');
const steamKeywords=new RegExp('<[^>]+>|'+Object.keys(steamTerms).join('|')+'|'+keywords.source,'g');
// Only the live score uses these meanings. Other heroes and old saves
// also say 追撃 and 守り, with different targets or timing.
const concertTerms={
 追撃:'攻撃札1枚につき、シオンが同じ敵にもう1発。連撃でも基本は1回です。敵が倒れたら別の敵へ。「追撃2」は威力2の1発、「追撃＋2」はその威力を2増やします。',
 守り:'攻撃以外の札を使った後、シオンが自動で足すブロックです。守り2なら、7ブロックの札と合わせて9ブロックになります。',
 連撃:'1枚で何度も当てる攻撃。5ダメージ×3なら、威力5を3回当てます。攻撃札の枚数は1枚と数えます。',
 各打:'攻撃の1発ずつに効果が乗ります。5×3に各打＋1なら6×3。シオンの追撃には乗りません。',
 貫通:'敵のブロックを減らさずに、そのままHPにダメージを与えます。',
 反響:glossary.反響,
 デッキ応援:'デッキに入れた時点でシオンの応援に加わります。戦闘でこの札を引いたり使ったりする必要はありません。',
 同名強化:'同じ曲の2枚目で、その曲の応援が強くなります。強化版も同じ曲。3枚目以降は応援の強さもセットの種類数も変わりません。',
 応援セット:'同じマークの別々の曲を3種そろえると基本効果、5種で上位効果も発動します。別のマークのセットと併用できます。',
 温存:'熱狂を使わず、次の1枚だけ通常で演奏します。その後は熱狂3以上なら自動で本奏に戻ります。',
 大曲:'「大曲」と書かれた攻撃札です。王冠は大曲セットの印。王冠の付いたパワーはセットに数えますが、大曲の攻撃には含みません。',
 軽い攻撃:glossary.軽い攻撃,防御札:glossary.防御札,速弾き:glossary.速弾き,
 熱狂:glossary.熱狂,本奏:glossary.本奏,
 ラストコード:glossary.ラストコード+'本奏4回以上なら全体にもう1発。シオンの追撃とは別です。',
 パワー:'この札を使うと、戦闘終了まで「以後」と書かれた効果が続きます。同じ札の「デッキ応援」は使う前から有効です。',
 廃棄:glossary.廃棄,
 保留:'ターン終了時に捨てず、次のターンもこの札を手札に残します。'
};
const concertKeywords=new RegExp('<[^>]+>|'+Object.keys(concertTerms).sort((a,b)=>b.length-a.length).join('|')+'|'+keywords.source,'g');
const queenKeywords=typeof queenLexicon==='undefined'?keywords:new RegExp('<[^>]+>|'+queenLexicon.source+'|'+keywords.source,'g');
// The two versions share an owner and portraits, but not their sword mechanics.
const forgeWords={
 玉座の双剣:'戦闘開始時に花弁を3枚得る。最初の鍛造で白と黒の巨剣を作る。毎ターン最初の鍛造に＋8、4ブロック。鍛造50以上で巨剣の基礎威力が3倍。',
 花弁:'戦闘中は次のターンにも持ち越せる。上限なし。カードに示された枚数をエナジーと一緒に支払う。3枚で蕾、5枚で五分咲き、7枚で七分咲き、10枚以上で満開。開花は見た目のみ。',
 花弁関連札:'花弁を得る、使う、枚数を参照する札と巨剣を砕く札。同名札も1枚ずつ数え、戦闘中だけの複製は除く。',
 プレート:'自分のターン終了時、プレートの値だけブロックを得て、プレートが1減る。',
 単独斬り:'巨剣を1本だけ振る。紅の巨剣も対象。交差斬りでは《形見》の強化を使わない。',
 紅の巨剣:'《白黒の戴冠》で鍛造100に達すると双剣が融合して進化。2コスト・保留。敵全体に鍛造値の9倍。両剣の専用強化を引き継ぎ、進化3回分を重ねると初撃はさらに4倍。粉砕・交差斬りはできない。',
 鍛造:'最初の鍛造で白と黒の巨剣を作る。毎ターン最初の鍛造に＋8、4ブロック。50以上で基礎威力が3倍。さらに30と50で進化し、次の一振りは強化込みで2倍、2回分を重ねると3倍。ターン終了や粉砕でも残る。',
 鍛造札:'鍛造を行う攻撃かスキル。《深紅の研磨》《研ぎ澄ます》《戴冠の火》《親衛隊長》《返り咲き》も含む。パワー《炉心》と巨剣は対象外。',
 巨剣:'各2コストで保留。白は敵全体に鍛造値の1倍、黒は敵1体に2倍。鍛造50以上で白は3倍、黒は6倍。進化倍率は白黒で共有し、交差斬りなら両方に乗る。再発動と追撃は進化倍率の対象外。各ターン1回ずつ。使用後は捨て札へ。',
 交差斬り:'手札の巨剣2本の合計コスト（通常4、《白黒の戴冠》で−1）で攻撃。白の巨剣で敵全体を攻撃した後、黒の巨剣で指定した敵を攻撃する。カードの使用は1枚分。',
 威圧:'敵の攻撃を抑える札。筋力低下はターン終了時まで続き、筋力はマイナスにもなる。連撃の各攻撃に反映し、敵の行動後に低下分だけ戻る。',
 粉砕:'手札の巨剣を1ターンに1本まで砕く。形態Ⅰ／Ⅱ／Ⅲで花弁を3／5／10枚得て、鍛造20。融合しなければ、残った巨剣を振ると砕いた巨剣が捨て札に復活し、花弁は残る。',
 砕く:'形態に応じ花弁を3／5／10枚得て、鍛造20。白の巨剣なら敵全体に威圧5、黒の巨剣なら敵全体に弱体1。融合しなければ、残した巨剣を振ると捨て札に復活する。',
 花時雨:'花弁を全て支払い、枚数分ランダムに攻撃。手札の複製も全消費。追加発動では支払わず、最初と同じ回数だけ攻撃する。'
};
const forgeKeywords=new RegExp('<[^>]+>|'+Object.keys(forgeWords).sort((a,b)=>b.length-a.length).join('|')+'|'+keywords.source,'g');
function activeEliasTerm(term){
 if(game?.phase==='battle'&&game.elias){
  if(term==='魂'&&eliasKit.soulCard(game)!==cards.elSoul)return '3コストの状態異常。'+eliasKit.soulCard(game).desc;
  if(game.elias.severed){
   if(term==='ミラ'||term==='ミラの筋力')return '愛の終焉により自動攻撃は停止中。ミラが得る筋力はエリアスが受け取る。';
   if(term==='捨て札'||term==='埋葬')return eliasTerms[term].replace('ミラの筋力','エリアスの筋力');
  }
 }
 return eliasTerms[term];
}
function activeTerm(term){
 if(game?.key==='concert'&&!game.concertRules){
   if(term==='熱狂')return '実際に払った攻撃コストが2なら＋1、3以上なら＋2。上限2。合いの手が終わるたびに1下がり、残りは次のターンへ。';
   if(term==='反響')return '戦闘中に最大30まで蓄積。次の前奏の後に全体へ一度放ち、蓄積値の半分をブロックにします（切り上げ、最大6）。';
   if(term==='本奏')return '前奏の代わりに元のコストで演奏する。';
   if(term==='ラストコード')return 'エネルギー9以上で全消費し、敵全体に消費量の2倍のダメージ。';
 }
 if(game?.key==='koga'){
   if(term==='血液'||term==='自傷')return 'HPを失った分だけ血液を獲得。上限20。ターン終了時の維持費不足による自傷は血液になりません。';
   if(term==='獣化')return '獣化薬を使うとマックスが戦闘終了まで暴走し、血液を10得ます。';
   if(term==='暴走'&&game.awake==='koga2')return '開幕から威力2倍。HPが一度でも半分以下になると戦闘終了まで3倍。維持費は血液10です。';
 }
 const amount=term?.match(/^ライトニング([0-9０-９]+)$/);
 if(amount)return 'ランダムな敵1体に固定'+amount[1].normalize('NFKC')+'ダメージ。カードの使用回数には含まれない。';
 const charge=term?.match(/^帯電([0-9０-９]+)$/);
 if(charge)return 'このカードで帯電'+charge[1].normalize('NFKC')+'を得る。次の雷攻撃の全ヒットに帯電分を加算し、全て消費する。';
 const key=game?.awake;
 if(key==='jeff0'&&term==='帯電')return glossary.帯電+'《残響雷》による帯電を除き、《雷神の心臓》で帯電を合計2得るたびにライトニング10を2回発動。毎ターン初回は2回とも敵全体に命中する。';
 if(game?.key==='chain'&&term==='最大投擲威力')return '現在の最高威力 '+(game.maxThrow||0)+'。'+glossary[term];
 if((key==='chain2'||game?.fullAwakening)&&term==='連射')return '鎖槍を発射するたびに＋1、最大8本。次ターンも本数を維持し、毎ターン最初の鎖槍のコストが1減ります。';
 if((key==='chain1'||game?.fullAwakening)&&term==='拘束')return '付与量＋2、付与時に3ブロック。敵の行動前に拘束値とその半分（切り捨て）の合計を与え、拘束が1減ります。';
 if(key==='kanade2'&&term==='共鳴')return '演者を交代すると1増加。共鳴4と2エネルギーで合体技を発動。各戦闘の初回は攻撃型と防御型を同時に使います。';
 if(key==='kanade1'&&term==='音紋')return '付与量＋2。起爆で音紋数×4.5（切り捨て）のダメージを与え、他の敵にもその半分を与えます。';
 if(key==='ice1'&&['凍結','砕氷'].includes(term))return '凍結1段階ごとに威力＋'+combatRules.frostPercent*1.5+'％。上限で攻撃すると砕氷し、凍結が'+Math.floor(combatRules.frostLimit/2)+'残ります。毎ターン2回までエネルギー＋1。';
 return glossary[term];
}
// The same generated card can be written as 《ダイヤのQ》 or ♦Q.
// TRICKSTER and 銀の予告 create the basic card 早業.
const violetRefs=new Map([['《'+cards.vt2.name+'》',['vt2']]]);
for(const c of Object.values(cards)){
 if(c.owner!=='violette'||c.rarity!=='generated')continue;
 const suffix=c.base?'＋':'';
 violetRefs.set('《'+(c.base?cards[c.base]:c).name+'》'+suffix,[c.id]);
 violetRefs.set(violetteKit.face({s:c.vSuit,r:c.vRank})+suffix,[c.id]);
}
for(const label of ['クラブの7か9','クラブの7と9','クラブのJ、Q、K、A']){
 violetRefs.set(label,label.slice('クラブの'.length).split(/[かと、]/).flatMap(rank=>violetRefs.get('♣'+rank)));
}
const violetKeywords=new RegExp('<[^>]+>|'+[...violetRefs.keys()].sort((a,b)=>b.length-a.length).join('|')+'|'+keywords.source,'g');
function generatedArt(card){
 return '<span class="generatedArt" aria-hidden="true" style="'+illustration(card,true)+'"></span>';
}
// Prize previews share the card and relic tooltips. Keep the actual variant ID.
function prizeAttrs(item){
 return 'data-prize data-term '+(item.type?'data-generated="'+item.id+'"':'data-relic="'+item.id+'" data-hint=""');
}
function prizeName(item,focusable=true){
 return '<u '+prizeAttrs(item)+(focusable?' tabindex="0"':'')+'>'+item.name+'</u>';
}
const eventPrizes=new Map([...Object.values(relics),cards.s1burn,cards.s2shoal,cards.s2regret,cards.s3page].map(item=>[item.name,item]));
function prizeText(text,choice=false,items=[]){
 // Split named rewards before marking glossary words inside the surrounding prose.
 function format(s,i=0){
   const item=items[i];
   if(!item)return choice?terms(s):s;
   return s.split(item.name).map(part=>format(part,i+1)).join(prizeName(item,!choice));
 }
 return text.split(/(《[^》]+》)/).map(part=>{
   const name=part.startsWith('《')&&part.slice(1,-1);
   const item=name&&(items.find(c=>c.name===name)||eventPrizes.get(name));
   if(item)return '《'+prizeName(item,!choice)+'》';
   return format(part);
 }).join('');
}
function prizeFaces(c){
 if(c.flip)return [0,1].map(side=>yatoKit.face(null,c,side));
 if(c.pair)return [c,cards[c.pair]];
 if(c.owner==='queen'&&c.tone==='')return [c,cards[queenKit.dye(c.id,'W')],cards[queenKit.dye(c.id,'K')]];
 return [c];
}
function prizeFaceLabel(c,i){
 if(c.flip)return i?'裏技':'表技';
 if(c.pair)return c.fire?'炎技':'剣技';
 return ['判決前','白札','黒札'][i];
}
// Keep existing object, ice and soul explanations, including battle-specific values.
const generatedRefs={
 rime:new Map([['氷閃剣',['riSlash','riFinish']],['極光反転',['riFinish']],['大剣氷装',['riCoat']]]),
 chain:new Map([['速射鎖槍',['reverse']],['目眩',['dizzy']]]),
 jeff:new Map(Object.values(cards).filter(c=>c.owner==='jeff'&&c.weapon!=null).map(c=>[c.name,[c.id]])),
 koga:new Map([['命令札3種',['kgG1','kgG2','kgG3']],['強撃解放',['kgG4']],['必殺技',['kgS1','kgS2','kgS3']]]),
 yato:new Map([['同属性奥義',['yaArt0','yaArt1','yaArt2']]])
};
generatedRefs.jeff.set('ハーディス',['jHades']);
// These rules belong to the blade even when its entries are opened from another hero's catalog.
const rimeTerms={
 氷閃剣属性:'《氷閃剣》《極光反転》《空を埋める剣群》《満天の極光》の4種です。どれも多段攻撃や全体攻撃で使用数は1枚分。生成や反転で姿が変わるのは最初の2種だけです。',
 通常の氷閃剣:'カード名が《氷閃剣》のときだけを指します。《極光反転》の本体は含みません。',
 連撃数:'生成した剣がある間に使った氷閃剣属性のカード1枚につき＋1。天に掲げるで移しても増えません。連撃数が2なら、極光反転は自身の1段を加えて3回攻撃します。',
 連撃:'狙う敵を替えても連撃は続きます。極光反転を使うか、生成した剣がすべて手札からなくなると終了します。',
 最終段:'極光反転の最後の1撃です。例えば3連撃なら、最終段の強化が乗るのは3撃目だけです。',
 反転回数:'この戦闘で既に《極光反転》を使った回数です。毎ターン最初の1枚は、1回につき最終段とブロックが各＋4（最大＋16）。同じターンの2枚目以降も回数に含みます。多段攻撃や自動再発動でも1枚につき1回です。',
 基本ブロック:'極光反転の基本値は4です。毎ターン最初の1枚は反転回数に応じて最大＋16。《受け太刀》で＋6、強化版なら＋9。さらに《受け太刀》使用時の自己凍結1につき＋4。《再結晶》の強化や敏捷も加わります。',
 生成数:'この戦闘で作った氷閃剣の合計です。手札に入らず捨て札に生成した分や、敵の頭上に作った分も数えます。引き直し、手札から頭上への移動、落下、極光反転への変化では増えません。',
 使用数:'このターンに使った氷閃剣属性のカードの枚数です。何段当たっても1枚と数えます。頭上への移動や落下では増えません。',
 落下:'自分の攻撃がその敵に1ヒットするたび、頭上の氷閃剣が1本落ちて追加攻撃します。残りは次の攻撃に持ち越します。落下で別の剣は落ちません。凍結の倍率は攻撃開始時と同じです。',
 空を埋める剣群:'この戦闘での氷閃剣の生成数と同じ回数だけ攻撃します。使い終えた剣も数えます。',
 満天の極光:'全エネルギーを支払い、攻撃中だけ自己凍結＋10。上限を超えた値にXを足した威力で、この戦闘の極光反転の回数だけ攻撃します。自己凍結は攻撃後に元の値へ戻ります。反転0回では攻撃せず、通常の上限まで自己凍結が残ります。',
 凍結:'凍結1につき、この敵が攻撃で受けるダメージが'+combatRules.frostPercent+'％増えます。多段攻撃や落下も含めて全段が同じ倍率になり、攻撃1回につき凍結を'+combatRules.frostLoss+'だけ消費します。凍結'+combatRules.frostLimit+'では全段が'+frostMultiplier(combatRules.frostLimit)+'倍になり、攻撃後に0に戻ります。',
 自己凍結:'凍結1につき敵の攻撃が'+combatRules.frostPercent+'％強くなります。敵1体の攻撃後、全段を防いでも'+combatRules.frostLoss+'減ります。多段でも1回です。凍結'+combatRules.frostLimit+'では全段が'+frostMultiplier(combatRules.frostLimit)+'倍になり、攻撃後に0に戻ります。共通と一閃の防御札は、使用時の自己凍結1につきブロック＋4。自己凍結は消費しません。《満天の極光》の攻撃中だけ上限を超えます。',
 保留:'このカードを手札に残して次のターンに持ち越します。極光反転なら連撃数と《再結晶》《蓄光刀身》の強化も残ります。「このターン」の効果は終了します。',
 消滅:'生成したコスト0の大剣氷装は、使っても捨てても捨て札に入りません。手札に残った通常の氷閃剣はターン終了時に廃棄、極光反転は保留されます。'
};
const generatedKeywords={};
for(const [owner,refs] of Object.entries(generatedRefs)){
 generatedKeywords[owner]=new RegExp('<[^>]+>|'+[...refs.keys()].join('|')+'|'+keywords.source,'g');
}
generatedKeywords.rime=new RegExp('<[^>]+>|'+Object.keys(rimeTerms).join('|')+'|'+generatedKeywords.rime.source,'g');
function terms(text,owner,source){
 const elias=owner==='elias';
 const generating=owner==='violette'&&text.includes('生成');
 const generated=[];
 const forge=owner==='queen'&&source?.qf;
 const queen=!forge&&owner==='queen'&&typeof queenLexicon!=='undefined';
 const live=owner==='concert'&&source?.liveSong;
 const pattern=live?concertKeywords:forge?forgeKeywords:queen?queenKeywords:generating?violetKeywords:elias?eliasKeywords:owner==='steam'?steamKeywords:generatedKeywords[owner]||keywords;
 return text.replace(pattern,word=>{
  if(word.startsWith('<'))return word;
  if(live||owner==='jeff'&&source?.weapon===1)return '<u data-term="'+word+'" data-tap-term="'+owner+'">'+word+'</u>';
  if(owner==='rime'&&word==='氷閃剣'&&text.endsWith('攻撃・氷閃剣'))
   return '<u data-term="氷閃剣属性" data-rime-term>'+word+'</u>';
  if(owner==='rime'&&word==='凍結'&&['Ritual','Sky','Arc'].includes(source?.rime))
   return '<u data-term="自己凍結" data-rime-term>'+word+'</u>';
  if(owner==='rime'&&Object.hasOwn(rimeTerms,word))return '<u data-term="'+word+'" data-rime-term>'+word+'</u>';
  if(forge&&Object.hasOwn(forgeWords,word))return '<u data-term="'+word+'" data-forge-term>'+word+'</u>';
  if(generating||generatedRefs[owner]){
   const refs=generating?violetRefs.get(word):
     owner==='rime'&&word==='大剣氷装'&&source?.rime==='Engine'?['riFree']:
     word==='ハーディス'&&source?.id==='jf43+'?['jHades+']:generatedRefs[owner].get(word);
   if(refs){
     // A condition can name both blades before a second reference to the generated one.
     if(owner==='rime')generated.length=0;
     generated.push(...refs);
   }
   const ids=word==='生成'?generated:refs;
   if(ids?.length){
     // Grouped club ranks share one illustration.
     const art=generating&&refs?generatedArt(cards[refs[0]]):'';
     return '<u data-term="'+word+'" data-generated="'+ids.join(' ')+'">'+art+word+'</u>';
   }
  }
  if(queen&&queenLexicon.meaning(word))return '<u data-term="'+word+'" data-queen-term>'+word+'</u>';
  if(owner==='steam'&&Object.hasOwn(steamTerms,word))return '<u data-term="'+word+'" data-steam-term>'+word+'</u>';
  const scoped=elias&&Object.hasOwn(eliasTerms,word);
  return '<u data-term="'+word+'"'+(scoped?' data-elias-term':'')+'>'+word+'</u>';
 });
}

function setupTooltips(){
 const tip=document.createElement('div');
 tip.id='termTip';
 tip.setAttribute('role','tooltip');
 const heading=document.createElement('strong'),body=document.createElement('div');
 tip.append(heading,body);
 let current,press,inspected,pinned=false;
 function cancelPress(){
   if(press)clearTimeout(press.timer);
   press=null;
 }
 function hide(){
   cancelPress();
   current?.removeAttribute('aria-describedby');
   current=null;
   pinned=false;
   tip.remove();
 }
 function show(node,tapped=false){
   hide();
   if(!node)return;
   const dismissible=tapped||node.hasAttribute('data-tap-term');
   tip.classList.toggle('tapTermTip',dismissible);
   tip.classList.toggle('generatedTip',!!node.dataset.generated);
   tip.classList.toggle('rqTip',node.hasAttribute('data-queen-term')||node.hasAttribute('data-forge-term'));
   const foe=encounters[node.dataset.foe];
   const item=relics[node.dataset.relic];
   if(node.dataset.bjSuit){
     const info=sumireUI.suitTip(node.dataset.bjSuit);
     heading.textContent=info.title;
     body.textContent=info.hint;
   }else if(node.matches('.rxSlot[data-slot]')){
     heading.textContent='';
     body.textContent=node.getAttribute('aria-label');
   }else if(node.dataset.rx==='inspect'||node.dataset.status||node.dataset.power||node.hasAttribute("data-ya-detail")||node.hasAttribute("data-eye-cuts")||node.matches('.rqJudge')){
     heading.textContent=node.dataset.title;
     body.textContent=node.dataset.hint;
   }else if(node.dataset.generated){
     const prize=node.hasAttribute('data-prize');
     const list=prize?prizeFaces(cards[node.dataset.generated]):node.dataset.generated.split(' ').map(id=>cards[id]);
     heading.textContent=list.length===1||prize?list[0].name:list[0].owner==='rime'?'氷閃剣属性':'生成カード';
     if(prize&&node.closest('.event'))heading.insertAdjacentHTML('afterbegin',cardFace.eventPip(list[0]));
     body.replaceChildren(...list.map((c,i)=>{
       const row=document.createElement('div');
       row.insertAdjacentHTML('afterbegin',generatedArt(c));
       const details=document.createElement('span');
       const name=list.length===1||prize&&!i?'':c.name+'　';
       const face=prize&&list.length>1?prizeFaceLabel(c,i)+'　':'';
       const type=c.owner==='rime'?cardFace.label(c):c.type;
       details.textContent=face+name+type+(c.unusable?'・使用不可':'・コスト '+(c.xCost?'X':c.cost))+'\n'+c.desc;
       if(c.keep&&!c.desc.includes('保留'))details.textContent+=' 保留';
       if(c.exile&&!c.desc.includes('廃棄'))details.textContent+=' 廃棄';
       if(prize&&c.ethereal&&!c.desc.includes('エセリアル'))details.textContent+=' エセリアル';
       // Generated previews are text-only, so their keywords cannot open another tip.
       if(c.owner==='jeff'&&c.weapon===1)details.textContent+='\n反響　'+echoRule;
       if(prize&&c.enchantment&&!c.desc.includes(c.enchantment.hint))details.textContent+='\n'+c.enchantment.name+'　'+c.enchantment.hint;
       row.append(details);
       return row;
     }));
   }else if(foe&&game?.lineup&&node.closest('.battle')){
     heading.textContent=game.formationInfo.title;
     body.textContent=formationUI.tip(game);
   }else if(foe){
     const guide=bossGuide.describe(foe,game);
     heading.textContent=guide?.trait||(foe.sector===3&&foe.kind==='elite'?foe.name:foe.trait);
     body.textContent=enemyGuide.brief(node.dataset.foe,game,guide);
   }else if(node.hasAttribute('data-tap-term')){
     const word=node.dataset.term;
     heading.textContent=word;
     body.textContent=(node.dataset.tapTerm==='concert'&&concertTerms[word])||glossary[word]||activeTerm(word);
   }else if(node.hasAttribute('data-rime-term')){
     heading.textContent=node.dataset.term;
     body.textContent=rimeTerms[node.dataset.term];
     if(node.closest('.riPolaris')||game?.bossPower==='POLARIS'){
       if(node.dataset.term==='凍結')body.textContent+='《POLARIS》で付与した凍結は攻撃を受けても減りません。';
       if(node.dataset.term==='自己凍結')body.textContent='《POLARIS》使用後は被ダメージが増えず、攻撃を受けても凍結が減りません。自己凍結1につき氷閃剣と極光反転の全段の威力が1上がります。防御札のブロック強化も有効です。';
     }
   }else if(node.hasAttribute('data-forge-term')){
     const word=node.dataset.term;
     heading.textContent=word;
     let text=forgeWords[word];
     if(game?.queenForge){
       if(queenForgeKit.awakened(game,0)&&['鍛造','巨剣'].includes(word))text+=' '+forgeWords.紅の巨剣;
       if(queenForgeKit.awakened(game,1)&&['粉砕','砕く'].includes(word))text=text.replace('捨て札に復活','基礎威力の100％で追撃し、手札に復活');
       if(queenForgeKit.awakened(game,2)&&word==='花弁'){
         const paid=game.queenForge.petalsPaid||0;
         text+=' 毎ターン最初の消費で鍛造20。1枚ごとに4ブロック（3枚まで）。今ターンの消費は'+paid+'枚。'+(paid>=3?'追加効果発動済み。':'あと'+(3-paid)+'枚でエナジー＋1、1枚引く。')+'終了時に'+Math.floor(paid/2)+'枚回収。';
       }
     }
     body.textContent=text;
   }else if(item){
     heading.textContent=rarityName(item.id)+'　'+item.name;
     body.textContent=(item.id==='starter_concert'&&game?.key==='concert'&&!game.concertRules?concertKit.classicHero.hint:item.desc)+(node.dataset.hint||'');
   }else{
     heading.textContent=node.dataset.term;
     const blood=node.closest('.bloodSeal');
     if(blood&&node.dataset.term==='血液')heading.textContent+='　'+blood.dataset.value+' / 20　累計消費 '+blood.dataset.spent;
     body.textContent=node.hasAttribute('data-queen-term')?queenLexicon.meaning(node.dataset.term):node.hasAttribute('data-steam-term')?steamTerms[node.dataset.term]:node.hasAttribute('data-elias-term')?activeEliasTerm(node.dataset.term):activeTerm(node.dataset.term);
   }
   current=node;
   pinned=tapped;
   if(!node.matches('.rxSlot'))node.setAttribute('aria-describedby',tip.id);
   (node.closest('dialog')||document.body).append(tip);
   const box=node.getBoundingClientRect(),grid=node.closest('.prizeGrid');
   const card=(grid||node.closest('.card,button[data-prize]'))?.getBoundingClientRect();
   const gap=12;
   tip.style.maxWidth=grid&&card.left>240?Math.floor(card.left-2*gap)+'px':'';
   const w=tip.offsetWidth,h=tip.offsetHeight;
   const clamp=(x,max)=>Math.max(gap,Math.min(max-gap,x));
   // Keep the shared once-per-turn rule visible above either sword.
   const top=node.closest('.rqDecision')?.getBoundingClientRect().top??box.top;
   let x=box.left+(box.width-w)/2,y=top-h-gap;
   if(card&&card.right+w+2*gap<innerWidth)x=card.right+gap;
   else if(card&&card.left>=w+2*gap)x=card.left-w-gap;
   else if(grid&&card.top>=h+2*gap)y=card.top-h-gap;
   if(card&&(x>box.right||x+w<box.left))y=box.top+(box.height-h)/2;
   else if(dismissible&&top<h+2*gap){
     if(innerHeight-box.bottom>=h+2*gap)y=box.bottom+gap;
     else{
       if(box.right+w+2*gap<=innerWidth)x=box.right+gap;
       else if(box.left>=w+2*gap)x=box.left-w-gap;
       if(x>box.right||x+w<box.left)y=box.top+(box.height-h)/2;
     }
   }
   tip.style.left=clamp(x,innerWidth-w)+'px';
   tip.style.top=clamp(y,innerHeight-h)+'px';
 }
 const selector='[data-rx="inspect"],[data-ya-detail],[data-status],[data-eye-cuts],[data-term],[data-foe],[data-relic],[data-power],.rxSlot[data-slot]';
 // Allow gamepad users to browse nested terms without moving a pointer.
 document.addEventListener('pad-term',e=>show(e.detail));

 // Only battle effects take priority over the unit button. Cards and
 // concert set badges have their own actions even when they use data-status.
 const effectSelector='.tags [data-status],.tags [data-eye-cuts],.powerRow [data-power],.blockShield';
 function inspectionTarget(target){
   const effect=target.closest(effectSelector);
   if(effect?.closest('.battle .unit[id]'))return effect;
   if(target.closest('u[data-term]:not([data-prize]),.detailRelic,.goodsItem,.supplyBadge'))return;
   const row=target.closest('[data-view-relic],.chestReward .relicRow,.relicRow.drop,.jfRewardRelic');
   if(row)return row.querySelector('[data-relic]');
   // In an event, only the object or its marked name opens the description.
   // Keep the rest of the decision button available to choose the outcome.
   if(!dialog.open)return target.closest('.event [data-relic]:not(button)');
 }
 function openDescription(node,tapped){
   if(node.dataset.relic){hide();return inspectRelic(node)}
   const unit=node.matches(effectSelector)&&node.closest('.battle .unit[id]');
   if(unit){hide();return showUnitEffects(unit,node)}
   show(node,tapped);
 }
 function touchTerm(target,point){
   const item=inspectionTarget(target);
   if(item)return item;
   let node=target.closest('[data-term]');
   // Safari can target the containing button or paragraph, especially on
   // the dotted underline. Test each line of a wrapped word separately.
   if(!node){
     const text=target.closest('.desc,.card,p,li');
     if(!text)return;
     const {clientX:x,clientY:y}=point;
     node=Array.from(text.querySelectorAll('u[data-term]')).find(word=>
       Array.from(word.getClientRects()).some(r=>x>=r.left-2&&x<=r.right+2&&y>=r.top-2&&y<=r.bottom+4));
   }
   if(!node?.dataset.term||node.closest('.pile')||node.hasAttribute('data-bj-suit'))return;
   // Only visible words in a normal hand take priority over the card.
   if(node.closest('.hand')&&(!node.matches('u')||node.closest('.picking,.dealing')||handSelection||selected>=0||game?.wheelPending))return;
   if(node.matches('u')||node.closest('.phonePreview')||!node.closest('button'))return node;
 }
 document.addEventListener('pointerdown',e=>{
   inspected=null;
   if(e.target.closest('#termTip.tapTermTip'))return;
   const previous=pinned?current:null;
   hide();
   if(e.pointerType!=='touch'||!e.isPrimary||e.button!==0||document.body.classList.contains('aiming'))return;
   const keyword=touchTerm(e.target,e);
   const suit=e.target.closest('[data-bj-suit]')||e.target.closest('.card')?.querySelector('.bjFace[data-bj-suit]');
   if(!keyword&&suit?.closest('.bjTable')){show(suit);return}
   const node=e.target.closest('[data-prize],.card [data-term="すり替え"]')||suit;
   if(!keyword&&!node)return;
   // A named prize inside a choice can receive the touch while the button gets the click.
   const target=e.target.closest('button')||keyword||node;
   press={id:e.pointerId,x:e.clientX,y:e.clientY,target,keyword,close:keyword===previous};
   if(keyword)inspected=target;
   // A short tap reads the word. A long press still previews the whole prize.
   if(!node)return;
   press.timer=setTimeout(()=>{
     if(!node.isConnected)return;
     if(target.closest('.hand')&&typeof cardCast!=='undefined'){
       if(!cardCast.cancelTap(target))return;
     }
     inspected=target;
     show(node);
   },450);
 },true);
 function endTap(point,event){
   const {keyword,x,y,close}=press;
   cancelPress();
   if(!keyword?.isConnected)return;
   const card=keyword.closest('.hand .card');
   const distance=Math.hypot(point.clientX-x,point.clientY-y);
   if(card){
     // Resolve before the drag controller can open a card's action menu.
     if(typeof cardCast==='undefined'||distance>=castFX.distance||!cardCast.cancelTap(card))return;
     phoneBattle.close();
   }else if(distance>10)return;
   // Avoid the mouse click that Safari can send to the enclosing card after a tap.
   if(event.cancelable)event.preventDefault();
   if(close)hide();
   else openDescription(keyword,true);
 }
 // When a native touch is available, finish it once on touchend, even if
 // WebKit omits part of the pointer sequence or targets the card instead.
 document.addEventListener('touchstart',e=>{
   if(e.touches.length!==1||document.body.classList.contains('aiming'))return cancelPress();
   const finger=e.touches[0];
   const target=document.elementFromPoint(finger.clientX,finger.clientY)||e.target;
   const dismiss=target.closest('#termTip.tapTermTip');
   const keyword=dismiss?current:touchTerm(target,finger)||press?.keyword||(target!==e.target&&touchTerm(e.target,finger));
   if(!keyword){
     if(!press)inspected=null;
     if(current&&tip.classList.contains('tapTermTip'))hide();
     return;
   }
   if(press?.keyword!==keyword){
     const close=!!dismiss||pinned&&current===keyword;
     if(!dismiss)hide();
     press={keyword,close,x:finger.clientX,y:finger.clientY};
     inspected=dismiss?tip:keyword.closest('button')||keyword;
   }
   press.finger=finger.identifier;
 },{capture:true,passive:true});
 document.addEventListener('touchmove',e=>{
   if(press?.finger==null)return;
   const t=e.touches[0];
   if(!t||t.identifier!==press.finger||Math.hypot(t.clientX-press.x,t.clientY-press.y)>10)cancelPress();
 },{capture:true,passive:true});
 document.addEventListener('touchcancel',cancelPress,true);
 document.addEventListener('touchend',e=>{
   if(press?.finger==null)return;
   const t=e.changedTouches[0];
   if(t?.identifier===press.finger)endTap(t,e);
 },{capture:true,passive:false});
 for(const event of ['pointerup','pointercancel'])document.addEventListener(event,e=>{
   if(press?.id!==e.pointerId)return;
   if(press.finger!=null&&(event==='pointercancel'||!press.keyword?.closest('.hand')))return;
   if(event==='pointercancel')cancelPress();
   else endTap(e,e);
 },true);
 document.addEventListener('contextmenu',e=>{
   if(!(press?.target||inspected)?.contains(e.target))return;
   e.preventDefault();
   e.stopImmediatePropagation();
 },true);

 // New prizes or shop goods can appear under a stationary mouse.
 document.addEventListener('pointerover',e=>{
   if(pinned||press||e.pointerType!=='mouse'||document.body.classList.contains('rxDragging'))return;
   const item=e.target.closest('.market button.goodsItem,[data-prize]');
   if(item&&item!==current)show(item);
 },true);

 // A hand card rises under a stationary pointer. Only actual pointer movement
 // should change the selected word during that transition.
 document.addEventListener('pointermove',e=>{
   if(pinned||e.target.closest('#termTip.tapTermTip'))return;
   if(e.pointerType==='touch'){
     if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)cancelPress();
     if(press||inspected||e.target.closest('[data-prize],[data-term]'))return;
   }else if(press)return;
   const node=document.body.classList.contains('rxDragging')?null:e.target.closest(selector);
   // A captured bottle still receives moves over the battlefield. Hovering
   // it here would leave its old description behind after the drop.
   if(node?.matches('.rxSlot')&&node.hasPointerCapture(e.pointerId))return;
   if(node!==current)show(node);
 },true);
 document.addEventListener('pointerout',e=>{
   if(!pinned&&!press&&e.pointerType!=='touch'&&(!e.relatedTarget||current?.hasAttribute('data-prize')&&!current.contains(e.relatedTarget)))hide();
 },true);
 for(const event of ['keydown','close'])document.addEventListener(event,hide,true);
 document.addEventListener('scroll',e=>{if(!tip.contains(e.target))hide()},true);
 document.addEventListener('focusin',e=>{
   if(pinned||press)return;
   if(e.target.matches('.goodsItem:focus-visible,[data-eye-cuts],.rxSlot[data-slot]:focus-visible,.rqJudge:focus-visible,[data-prize]:focus-visible,.bjStock:focus-visible'))show(e.target);
   else if(e.target.matches('.card:focus-visible'))show(e.target.querySelector('.enchantBadge')||e.target.querySelector('[data-bj-suit]'));
 },true);
 document.addEventListener('click',e=>{
   // Catch the release click before either a button's own handler or a delegated action.
   if((e.detail||e.pointerType==='touch')&&inspected&&(inspected.contains(e.target)||tip.contains(e.target))){
     inspected=null;
     e.preventDefault();
     e.stopImmediatePropagation();
     return;
   }
   if(document.body.classList.contains('aiming'))return;
   // Reading an underlined word inside a card must never pick
   // the reward, spend gold, or dismiss the enlarged phone card.
   if(e.target.closest('#termTip.tapTermTip')){
     e.preventDefault();e.stopImmediatePropagation();hide();return;
   }
   const touchClick=e.pointerType==='touch'||e.detail>0&&(matchMedia('(any-pointer:coarse)').matches||!e.pointerType&&navigator.maxTouchPoints>0);
   const keyword=touchClick?touchTerm(e.target,e):inspectionTarget(e.target)||e.target.closest('[data-tap-term]');
   if(keyword&&(touchClick||!keyword.closest('.hand'))){
     e.preventDefault();e.stopImmediatePropagation();
     if(touchClick&&pinned&&keyword===current)hide();
     else openDescription(keyword,!!touchClick);
     return;
   }
   const detail=e.target.closest('[data-eye-cuts],.bjStock[data-term]');
   if(detail)show(detail);
   const prize=e.target.closest('[data-prize]');
   if(prize&&!prize.closest('button'))show(prize);
 },true);
 window.addEventListener('blur',hide);
 window.addEventListener('resize',hide);
}
setupTooltips();
