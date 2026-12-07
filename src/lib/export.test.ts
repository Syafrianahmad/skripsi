import { describe, expect, it } from 'vitest'
import { csvDownload, toCsv, type ExportRow } from './export.ts'

const rows: ExportRow[] = [
  { doc: 68, model: 'hybrid', rougeL: 0.8123, output: 'Ibu masak, "sayur"\nbaru' },
]

describe('toCsv', () => {
  it('writes a header and quotes fields that contain separators, quotes or newlines', () => {
    expect(toCsv(rows)).toBe(
      'doc,model,rouge_l,output\r\n68,hybrid,0.8123,"Ibu masak, ""sayur""\nbaru"',
    )
  })
})

describe('csvDownload', () => {
  it('starts the file with the UTF-8 BOM bytes so Excel reads curly quotes and Javanese text as UTF-8', () => {
    const bytes = [...new TextEncoder().encode(csvDownload(rows))]
    expect(bytes.slice(0, 3)).toEqual([0xef, 0xbb, 0xbf])
  })

  it('is the same body as toCsv after the BOM', () => {
    expect(csvDownload(rows)).toBe('\uFEFF' + toCsv(rows))
  })
})

describe('toCsv formula neutralization', () => {
  const line = (output: string) => toCsv([{ doc: 1, model: 'murni', rougeL: 0.5, output }]).slice('doc,model,rouge_l,output\r\n'.length)

  it.each(['=1+1', '+1', '-1', '@SUM(A1)', '\t=1'])('prefixes an apostrophe so a spreadsheet does not run %j', (output) => {
    expect(line(output)).toBe(`1,murni,0.5,'${output}`)
  })

  it('neutralizes before quoting, so the apostrophe sits inside the quotes', () => {
    expect(line('=HYPERLINK("x","y")')).toBe('1,murni,0.5,"\'=HYPERLINK(""x"",""y"")"')
    expect(line('\r=1')).toBe('1,murni,0.5,"\'\r=1"')
  })

  it('leaves ordinary text and a formula character in the middle alone', () => {
    expect(line('Ibu = masak')).toBe('1,murni,0.5,Ibu = masak')
  })
})
