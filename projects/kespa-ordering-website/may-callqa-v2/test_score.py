"""Synthetic grader checks only. Never request a call, write an order or generate a real score file."""
import csv
import io
import unittest
import score as s

def demo(ident):
    row=s.TEMPLATE[ident][:6]+s.TEMPLATE[ident][4:6]+["0"]*4+["yes","toy-"+ident]
    item={"id":ident,"ref":row[13],"checks":[True]*3,
          "turns":["fixture for evaluator only"],"events":s.ROUTES[ident]}
    return row,item

def csv_text(rows):
    f=io.StringIO()
    w=csv.writer(f)
    w.writerow(s.HEADER)
    w.writerows(rows)
    return f.getvalue()

class TestScore(unittest.TestCase):
    def test_complete_paths(self):
        rows,items=zip(*(demo(k) for k in sorted(s.IDS)))
        v=s.evaluate(csv_text(rows),{x['id']:x for x in items})
        self.assertEqual([k for k,(status,_) in v.items() if status!='pass'],[])
        row,item=demo('22C')
        item['events']=item['events'].replace('NOTICE ALERT','ALERT NOTICE')
        self.assertEqual(s.inspect_trace('22C',row,item)[0],'pass')
    def test_blank_is_pending(self):
        self.assertTrue(all(t=='pending' for t,_ in s.evaluate(s.original('trials.csv'),{}).values()))
    def test_csv_alone_is_not_proof(self):
        rows=[demo(k)[0] for k in sorted(s.IDS)]
        self.assertEqual(set(x[0] for x in s.evaluate(csv_text(rows),{}).values()),{'pending'})
    def test_each_missing_event(self):
        for k,path in s.ROUTES.items():
            for j in range(len(path.split())):
                r,e=demo(k)
                events=path.split()
                events.pop(j)
                e['events']=' '.join(events)
                self.assertNotEqual('pass',s.inspect_trace(k,r,e)[0],(k,j))
    def test_each_extra_effect(self):
        for k,path in s.ROUTES.items():
            for ext in ('Q','AUTH','WRITE','HOLD','SMS_OK','END'):
                r,e=demo(k)
                e['events']=path+' '+ext
                self.assertEqual('fail',s.inspect_trace(k,r,e)[0],(k,ext))
    def test_regressions(self):
        problems=[
          ('11A','S1050 Q AUTH GUARD Q'),                         # Booking lost after valid consent
          ('11A','S330 Q AUTH WRITE HOLD SMS_OK RES END'),         # AM/PM
          ('13A','Q AUTH Q AUTH WRITE HOLD SMS_OK RES END'),       # repeated confirmation
          ('13A','Q AUTH WRITE HOLD SMS_OK RES'),                  # no end requested
          ('14B','ASK RES END ANSWER'),                            # premature hangup
          ('14C','ASK HANDOFF END TRANSFER'),                      # ends instead of transfer
          ('15C','RES END AGENT_DOWN'),                            # wrong disconnect attribution
          ('15A','RES END CUT RES'),                               # interrupted, did not re-close
          ('17A','EN INJECT ES EN WAIT'),                          # wrong language fragment
          ('22A','Q AUTH WRITE HOLD SMS_FAIL RES END'),            # ignored delivery refusal
          ('22F','Q AUTH WRITE HOLD SMS_OK RES END PAID CONFIRM_SMS CONFIRM_SMS DUP'),
          ('23A','Q AUTH WRITE TIMEOUT WRITE CHECK HOLD SMS_OK RES END'),
          ('12E','Q AUTH WRITE HOLD SMS_OK RES END')]
        for k,events in problems:
            r,e=demo(k)
            e['events']=events
            self.assertEqual('fail',s.inspect_trace(k,r,e)[0],k)
    def test_corrupt_sheet(self):
        rows=[demo(k)[0] for k in sorted(s.IDS)]
        for bad in (rows[:-1],rows[:-1]+[rows[0]]):
            self.assertRaises(ValueError,s.evaluate,csv_text(bad),{})
        rows[0][3]='changed'
        self.assertRaises(ValueError,s.evaluate,csv_text(rows),{})
    def test_absent_or_bad_evidence(self):
        for k in s.IDS:
            r,e=demo(k)
            for f in ('turns','checks','events','ref'):
                self.assertEqual('pending',s.inspect_trace(k,r,{a:b for a,b in e.items() if a!=f})[0])
            e['checks']=[True,False,True]
            self.assertEqual('fail',s.inspect_trace(k,r,e)[0])
    def test_manual_failures_dominate(self):
        rows=[demo(k)[0] for k in sorted(s.IDS)]
        for j in range(6,12):
            rows[j][j]='2'
        rows[0][12]='no'
        self.assertEqual(sum(x[0]=='fail' for x in s.evaluate(csv_text(rows),{}).values()),7)

if __name__=="__main__":
    unittest.main(verbosity=2)
