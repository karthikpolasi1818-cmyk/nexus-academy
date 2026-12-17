from decimal import Decimal, InvalidOperation

def grade(q, answer):
    if answer is None or answer == '' or answer == []: return 0, 'unanswered'
    if q['kind']=='descriptive': return 0, 'pending_review'
    correct=False
    try:
        if q['kind']=='mcq': correct=type(answer) is int and answer==q['answer']
        elif q['kind']=='msq': correct=isinstance(answer,list) and all(type(x) is int for x in answer) and sorted(set(answer))==sorted(q['answer'])
        elif q['kind']=='nat':
            n=Decimal(str(answer)); correct=n.is_finite() and abs(n-Decimal(str(q['answer'])))<=Decimal(str(q['tolerance']))
    except (ValueError,TypeError,InvalidOperation): pass
    return (q['marks'],'correct') if correct else (-q['negative'],'incorrect')
