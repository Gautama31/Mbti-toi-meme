import re
R=[('cuidar de você','cuidar de si'),('a você mesmo','a si mesmo'),('sobre você mesmo','sobre si mesmo'),('você mesmo','ele mesmo'),('para você','para ele'),('com você','com ele'),('em você','nele'),('de você','dele'),('Você','Ele'),('você','ele'),
('te fazer','fazê-lo'),('te levar','levá-lo'),('te arrastar','arrastá-lo'),('te prender','prendê-lo'),('te convencer','convencê-lo'),('te pegar','pegá-lo'),('te faz','o faz'),('te leva','o leva'),
('te traz','lhe traz'),('te dá','lhe dá'),('te é','lhe é'),('te','o')]
def to3(s):
  for a,b in R: s=re.sub(r'\b'+re.escape(a)+r'\b',b,s)
  s=s.replace('pode fazê-lo','pode fazê-lo')
  return s
