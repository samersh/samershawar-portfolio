"""Build assets/samer-shawar-cv.pdf. Needs Python 3.10+ with reportlab: python3 tools/build_cv.py assets/samer-shawar-cv.pdf"""
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_RIGHT
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, ListFlowable, ListItem
import sys

OUT = sys.argv[1]
BLUE = colors.HexColor("#0563C1")
INK = colors.HexColor("#1a1a1a")
GREY = colors.HexColor("#6b6b6b")
NOTE = colors.HexColor("#929292")
RULE = colors.HexColor("#bfbfbf")

name = ParagraphStyle("name", fontName="Helvetica", fontSize=22, leading=26, textColor=BLUE)
title = ParagraphStyle("title", fontName="Helvetica", fontSize=11, leading=14, textColor=INK, spaceBefore=2)
contact = ParagraphStyle("contact", fontName="Helvetica", fontSize=9.5, leading=12, textColor=GREY, spaceBefore=3)
h = ParagraphStyle("h", fontName="Helvetica", fontSize=11.5, leading=14, textColor=BLUE, spaceBefore=9, spaceAfter=1)
body = ParagraphStyle("body", fontName="Helvetica", fontSize=10, leading=13.5, textColor=INK)
role = ParagraphStyle("role", fontName="Helvetica", fontSize=11.5, leading=13, textColor=INK)
date = ParagraphStyle("date", parent=role, alignment=TA_RIGHT)
loc = ParagraphStyle("loc", fontName="Helvetica", fontSize=9.5, leading=12, textColor=GREY)
edu = ParagraphStyle("edu", fontName="Helvetica", fontSize=10, leading=13, textColor=INK)
eduy = ParagraphStyle("eduy", parent=edu, alignment=TA_RIGHT)
note = ParagraphStyle("note", fontName="Helvetica", fontSize=9.5, leading=12.5, textColor=NOTE)

def section(t):
    return [Paragraph(t, h), HRFlowable(width="100%", thickness=0.6, color=RULE, spaceBefore=1, spaceAfter=6)]

def bullets(items):
    return ListFlowable([ListItem(Paragraph(i, body), leftIndent=12, value="•", spaceAfter=1.5) for i in items],
                        bulletType="bullet", start="•", bulletFontSize=10, leftIndent=12, bulletOffsetY=0, spaceBefore=3)

def row(left, right, ls, rs, w=4.9):
    t = Table([[Paragraph(left, ls), Paragraph(right, rs)]], colWidths=[w * inch, None])
    t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                           ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
                           ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    return t

S = []
S += [Paragraph("SAMER SHAWAR", name), Paragraph("PRODUCT DESIGNER", title),
      Paragraph('Jerusalem &nbsp;|&nbsp; <a href="mailto:samer.shawar@gmail.com" color="#0563C1">samer.shawar@gmail.com</a> '
                '&nbsp;|&nbsp; <a href="https://samershawar.com" color="#0563C1">samershawar.com</a> &nbsp;|&nbsp; +972 58 675 5227', contact)]

S += section("PROFILE")
S += [Paragraph("Product designer with ten years across SaaS product design and HCI research. What I enjoy most is sitting "
                "with users, watching where they get stuck, and turning that into interfaces that feel obvious. I like building "
                "design systems, running usability tests, prototyping in Figma, and the unglamorous accessibility and cleanup "
                "work that keeps a product consistent as it grows. Curious about AR and new ways people interact with technology.", body)]

S += section("PROFESSIONAL EXPERIENCE")
S += [Spacer(1, 2), row("Product Designer, Clove Digital", "Mar 2022 – Oct 2024", role, date), Paragraph("Jerusalem", loc),
      bullets(["Built and scaled the product’s design system, cutting new-feature design time by roughly a third across 4 product areas.",
               "Owned end-to-end design for enterprise Amazon seller tooling, from discovery and wireframes through final build with engineering and product.",
               "Audited existing screens for accessibility and folded accessibility checks into the design review process.",
               "Ran A/B tests and usability sessions that lifted engagement."]),
      Spacer(1, 7), row("UX Research Assistant, University of Siegen", "Jul 2019 – Jul 2020", role, date), Paragraph("Siegen, Germany", loc),
      bullets(["Led user testing and end-to-end journey mapping that informed product improvements across mobile and desktop.",
               "Refined complex, data-heavy interactions for research products through repeated usability sessions with researchers and engineers."])]

S += section("EDUCATION")
S += [row("MSc, Human-Computer Interaction – Universität Siegen", "2017 – 2020", edu, eduy),
      Spacer(1, 2.5), row("BA, New Media – Musrara Art School", "2012 – 2015", edu, eduy),
      Spacer(1, 2.5), row("Management Information Systems – Arab American University", "", edu, eduy)]

S += section("TECHNICAL SKILLS")
S += [Paragraph("Figma · Design Systems · Prototyping · Wireframes · User Flows · Usability Testing · UX Research · "
                "Quantitative &amp; Qualitative Research · Accessibility (WCAG)", body)]

S += section("LANGUAGES")
S += [Paragraph("Arabic (native) · English (fluent) · Hebrew (fluent)", body)]

S += section("SELECTED WORK")
S += [Paragraph("Reverse-engineered human hand kinematics at Waseda University to improve a robotic hand built to play saxophone. Tokyo, 2018.", body)]

S += section("NOTE")
S += [Paragraph("UX Mentor at Jerusalem High Tech Foundry (2022 – 2023): mentored 10 emerging designers through workshops "
                "on user-centered design, usability testing, and Figma prototyping.", note)]

doc = SimpleDocTemplate(OUT, pagesize=letter, leftMargin=0.8 * inch, rightMargin=0.8 * inch,
                        topMargin=0.6 * inch, bottomMargin=0.4 * inch,
                        title="Samer Shawar · Product Designer · CV", author="Samer Shawar")
doc.build(S)
print("built", OUT)
