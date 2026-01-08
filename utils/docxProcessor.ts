import JSZip from 'jszip';
import { transliterateText } from './transliterate';

export const processDocx = async (file: File): Promise<{ blob: Blob; textSample: string }> => {
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);

  // We primarily want to modify 'word/document.xml' for main content
  // Also 'word/header*.xml' and 'word/footer*.xml' for headers/footers
  const filesToProcess = Object.keys(zip.files).filter(path => 
    path.match(/^word\/(document|header\d+|footer\d+)\.xml$/)
  );

  let fullTextSample = '';

  for (const path of filesToProcess) {
    const xmlString = await zip.file(path)?.async('string');
    if (!xmlString) continue;

    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
    
    // Find all text nodes (<w:t>)
    // Namespace handling can be tricky in browsers, but getElementsByTagName usually works for standard docx xml
    const textNodes = xmlDoc.getElementsByTagName('w:t');

    for (let i = 0; i < textNodes.length; i++) {
      const node = textNodes[i];
      if (node.textContent) {
        const original = node.textContent;
        // Accumulate some sample text for the AI summary later (from main doc only)
        if (path === 'word/document.xml' && fullTextSample.length < 5000) {
           fullTextSample += transliterateText(original) + ' ';
        }
        
        // Transliterate
        node.textContent = transliterateText(original);
      }
    }

    const serializer = new XMLSerializer();
    const newXmlString = serializer.serializeToString(xmlDoc);
    zip.file(path, newXmlString);
  }

  const generatedBlob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });

  return { blob: generatedBlob, textSample: fullTextSample.trim() };
};
