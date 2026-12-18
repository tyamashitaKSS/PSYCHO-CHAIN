const cardValues = {
  "hit": {
    "hit": 6
  },
  "hit+": {
    "hit": 9
  },
  "guard": {
    "block": 5
  },
  "guard+": {
    "block": 8
  },
  "bind+": {
    "bind": 5
  },
  "barricade": {
    "cost": 0
  },
  "skin": {
    "block": 5,
    "beastBlock": 9
  },
  "skin+": {
    "block": 8,
    "beastGuard": 5
  },
  "cut": {
    "cost": 2,
    "hit": 8
  },
  "cut+": {
    "cost": 2,
    "hit": 12,
    "wound": 8,
    "weak": 3
  },
  "claw": {
    "hit": 8
  },
  "claw+": {
    "hit": 12
  },
  "clot": {
    "block": 10
  },
  "clot+": {
    "block": 13,
    "pay": 2
  },
  "frost": {
    "hit": 6
  },
  "frost+": {
    "hit": 9,
    "freeze": 4
  },
  "icewall": {
    "block": 5
  },
  "icewall+": {
    "block": 8
  },
  "spawn+": {
    "cost": 0,
    "shard": 1
  },
  "slash": {
    "blade": 6
  },
  "slash+": {
    "blade": 9,
    "yang": 2
  },
  "palm": {
    "fist": 5
  },
  "palm+": {
    "fist": 7,
    "down": 2,
    "weak": 2
  },
  "sheath": {
    "block": 5
  },
  "sheath+": {
    "yin": 2
  }
};
if(typeof module!=='undefined')module.exports=cardValues;
