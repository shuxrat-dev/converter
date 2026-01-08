// Mapping for simple characters
const CYRILLIC_TO_LATIN_MAP: Record<string, string> = {
  'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 
  'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 
  'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 
  'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 
  'х': 'x', 'ч': 'ch', 'ш': 'sh', 'ъ': "'", 'ь': '', 
  'э': 'e', 'ю': 'yu', 'я': 'ya', 'ў': "o'", 'қ': 'q', 
  'ғ': "g'", 'ҳ': 'h',
  
  // Uppercase
  'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 
  'Ж': 'J', 'З': 'Z', 'И': 'I', 'Й': 'Y', 'К': 'K', 
  'Л': 'L', 'М': 'M', 'Н': 'N', 'О': 'O', 'П': 'P', 
  'Р': 'R', 'С': 'S', 'Т': 'T', 'У': 'U', 'Ф': 'F', 
  'Х': 'X', 'Ч': 'Ch', 'Ш': 'Sh', 'Ъ': "'", 'Ь': '', 
  'Э': 'E', 'Ю': 'Yu', 'Я': 'Ya', 'Ў': "O'", 'Қ': 'Q', 
  'Ғ': "G'", 'Ҳ': 'H'
};

const VOWELS = new Set(['а', 'е', 'ё', 'и', 'о', 'у', 'э', 'ю', 'я', 'ў', 'А', 'Е', 'Ё', 'И', 'О', 'У', 'Э', 'Ю', 'Я', 'Ў']);

export const transliterateText = (text: string): string => {
  if (!text) return text;
  
  let result = '';
  const len = text.length;

  for (let i = 0; i < len; i++) {
    const char = text[i];
    const prevChar = i > 0 ? text[i - 1] : '';
    const nextChar = i < len - 1 ? text[i + 1] : '';

    // Handle 'Е' / 'е' logic
    if (char === 'е' || char === 'Е') {
      const isUpperCase = char === 'Е';
      // 'Ye' if at start of word or after a vowel
      // Simple word boundary check: whitespace or punctuation or start of string
      const isStartOfWord = i === 0 || /[^а-яА-ЯўқғҳЎҚҒҲ]/.test(prevChar);
      const isAfterVowel = VOWELS.has(prevChar);

      if (isStartOfWord || isAfterVowel) {
        result += isUpperCase ? 'Ye' : 'ye';
      } else {
        result += isUpperCase ? 'E' : 'e';
      }
      continue;
    }

    // Handle 'Ё' / 'ё' (Always Yo)
    if (char === 'ё') { result += 'yo'; continue; }
    if (char === 'Ё') { result += 'Yo'; continue; }

    // Handle 'Ц' / 'ц' (Usually Ts)
    if (char === 'ц') { 
      // In strict Uzbek latin, it's usually 'ts', but sometimes just 's'. 
      // Standard approach for automated tools is 'ts'.
      result += 'ts'; 
      continue; 
    }
    if (char === 'Ц') { 
      result += 'Ts'; 
      continue; 
    }
    
    // Simple mapping
    const mapped = CYRILLIC_TO_LATIN_MAP[char];
    if (mapped !== undefined) {
      result += mapped;
    } else {
      result += char;
    }
  }
  return result;
};
