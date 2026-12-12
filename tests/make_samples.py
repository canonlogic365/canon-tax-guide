# Synthetic sample tax documents (fake data) for reader tests
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
def box(c,x,y,w,h,label,val=None,vx=None):
    c.rect(x,y,w,h); c.setFont("Helvetica",6.5); c.drawString(x+3,y+h-9,label)
    if val is not None: c.setFont("Courier",10); c.drawString(vx or x+6,y+6,val)
def w2(path, copies=2):
    c=canvas.Canvas(path,pagesize=letter)
    for k in range(copies):
        oy=420-k*380
        c.setFont("Helvetica-Bold",9); c.drawString(40,oy+330,"Form W-2 Wage and Tax Statement 2026   Copy B-To Be Filed With Employee's FEDERAL Tax Return")
        box(c,40,oy+290,180,30,"a Employee's social security number","XXX-XX-1234")
        box(c,300,oy+290,120,30,"1 Wages, tips, other compensation","52,340.18")
        box(c,420,oy+290,130,30,"2 Federal income tax withheld","4,812.55")
        box(c,300,oy+260,120,30,"3 Social security wages","55,000.00")
        box(c,420,oy+260,130,30,"4 Social security tax withheld","3,410.00")
        box(c,300,oy+230,120,30,"5 Medicare wages and tips","55,000.00")
        box(c,420,oy+230,130,30,"6 Medicare tax withheld","797.50")
        box(c,420,oy+200,130,30,"12a See instructions for box 12")
        c.setFont("Courier",10); c.drawString(425,oy+206,"TT"); c.drawString(470,oy+206,"2,150.00")
        box(c,420,oy+170,130,30,"12b"); c.drawString(425,oy+176,"D"); c.drawString(470,oy+176,"2,660.00")
        box(c,40,oy+200,250,60,"c Employer's name, address, and ZIP code","SAMPLE WIDGETS LLC")
    c.save()
def int99(path):
    c=canvas.Canvas(path,pagesize=letter); c.setFont("Helvetica-Bold",11); c.drawString(40,740,"Form 1099-INT  Interest Income  2026  Copy B For Recipient")
    box(c,40,690,250,40,"PAYER'S name","SAMPLE CREDIT UNION")
    box(c,300,690,200,40,"1 Interest income","$ 1,875.42")
    box(c,300,650,200,40,"2 Early withdrawal penalty","$ 0.00")
    box(c,300,610,200,40,"3 Interest on U.S. Savings Bonds and Treasury obligations","$ 210.00")
    box(c,300,570,200,40,"4 Federal income tax withheld","$")
    box(c,300,530,200,40,"8 Tax-exempt interest","$ 95.00")
    c.save()
def div99(path):
    c=canvas.Canvas(path,pagesize=letter); c.setFont("Helvetica-Bold",11); c.drawString(40,740,"Form 1099-DIV  Dividends and Distributions 2026")
    box(c,300,690,200,40,"1a Total ordinary dividends","3,104.77")
    box(c,300,650,200,40,"1b Qualified dividends","2,540.10")
    box(c,300,610,200,40,"2a Total capital gain distr.","612.00")
    box(c,300,570,200,40,"4 Federal income tax withheld","0.00")
    c.save()
def r99(path):
    c=canvas.Canvas(path,pagesize=letter); c.setFont("Helvetica-Bold",11); c.drawString(40,740,"Form 1099-R Distributions From Pensions, Annuities, Retirement or Profit-Sharing Plans, IRAs, Insurance Contracts, etc. 2026")
    box(c,300,690,200,40,"1 Gross distribution","$ 12,000.00")
    box(c,300,650,200,40,"2a Taxable amount","$ 12,000.00")
    box(c,300,610,200,40,"4 Federal income tax withheld","$ 1,200.00")
    box(c,300,570,100,40,"7 Distribution code(s)","7")
    box(c,400,570,100,40,"IRA/SEP/SIMPLE","X")
    c.save()
def ssa(path):
    c=canvas.Canvas(path,pagesize=letter); c.setFont("Helvetica-Bold",11); c.drawString(40,740,"FORM SSA-1099 - SOCIAL SECURITY BENEFIT STATEMENT 2026")
    c.setFont("Helvetica",9); c.drawString(40,700,"Box 3. Benefits Paid in 2026"); c.drawString(250,700,"$24,316.80")
    c.drawString(40,680,"Box 4. Benefits Repaid to SSA in 2026"); c.drawString(250,680,"NONE")
    c.drawString(40,660,"Box 5. Net Benefits for 2026 (Box 3 minus Box 4)"); c.drawString(250,660,"$24,316.80")
    c.drawString(40,640,"Box 6. Voluntary Federal Income Tax Withheld"); c.drawString(250,640,"$1,200.00")
    c.save()
w2("w2.pdf"); int99("int.pdf"); div99("div.pdf"); r99("r.pdf"); ssa("ssa.pdf")
