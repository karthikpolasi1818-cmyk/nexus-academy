def extract_page(raw, page):
    import pymupdf
    with pymupdf.open(stream=raw,filetype='pdf') as doc:
        p=doc[page-1]
        if p.rect.width*p.rect.height>4_000_000: raise ValueError('OCR page too large')
        return p.get_text(textpage=p.get_textpage_ocr(language='eng',dpi=150,full=True))
