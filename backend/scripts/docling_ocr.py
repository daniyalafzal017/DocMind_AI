import json
import sys
from pathlib import Path


def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Missing file path argument"}))
        sys.exit(1)

    file_path = Path(sys.argv[1])
    if not file_path.exists():
        print(json.dumps({"error": f"File not found: {file_path}"}))
        sys.exit(1)

    try:
        from docling.datamodel.base_models import InputFormat
        from docling.datamodel.pipeline_options import PdfPipelineOptions
        from docling.document_converter import DocumentConverter, PdfFormatOption
    except ImportError as exc:
        print(
            json.dumps(
                {
                    "error": (
                        "Docling is not installed. Run `pip install docling` "
                        f"or configure DOCLING_SERVE_URL. ({exc})"
                    )
                }
            )
        )
        sys.exit(2)

    pipeline_options = PdfPipelineOptions()
    pipeline_options.do_ocr = True
    pipeline_options.do_table_structure = True

    converter = DocumentConverter(
        format_options={
            InputFormat.PDF: PdfFormatOption(pipeline_options=pipeline_options)
        }
    )

    result = converter.convert(str(file_path))
    doc = result.document

    pages_out = []
    if getattr(doc, "pages", None) and len(doc.pages) > 0:
        for page_no in sorted(doc.pages.keys()):
            page_md = doc.export_to_markdown(page_no=page_no).strip()
            if page_md:
                pages_out.append({"pageNumber": int(page_no), "text": page_md})

    if not pages_out:
        full_md = doc.export_to_markdown().strip()
        if full_md:
            pages_out.append({"pageNumber": 1, "text": full_md})

    print(
        json.dumps(
            {
                "pageCount": len(getattr(doc, "pages", {}) or {}) or len(pages_out) or 1,
                "pages": pages_out,
            }
        )
    )


if __name__ == "__main__":
    main()
