// One colour per format, the same on every page that shows them. Lines are what the built server wrote (film/research/same.txt) or the profile ids in src/profiles.ts.
export const FORMATS = [
  ['Peppol', 'Belgium', '#7db8ff', 'CustomizationID\n…peppol.eu:2017:\npoacc:billing:3.0\n\nPayableAmount\n2468.56', 'OpenPeppol rules'],
  ['XRechnung', 'Germany', '#ffd166', 'CustomizationID\n…xeinkauf.de:kosit:\nxrechnung_3.0\n\nPayableAmount\n2468.56', 'KoSIT rules'],
  ['CII', 'UN/CEFACT XML', '#c7a6ff', 'DuePayableAmount\n2468.56\n\n…peppol.eu:2017:\npoacc:billing:3.0', 'CEN rules'],
  ['Factur-X', 'France, Germany', '#ff9bb0', '%PDF-1.7\nPDF/A-3\n\nfactur-x.xml\nattached inside', 'Mustang'],
  ['eRačun', 'Croatia', '#5fd3c6', '…mfin.gov.hr:\ncius-2025:1.0\n\nKPD product codes,\nfound by words', 'Croatian tax\nadministration'],
  ['CIUS-RO', 'Romania', '#a8d86a', '…efactura.\nmfinante.ro:\nCIUS-RO:1.0.1', 'ANAF rules'],
  ['KSeF FA(3)', 'Poland', '#f7a35c', 'FA (3)\nschema 1-0E', 'Finance Ministry\nschema'],
];
