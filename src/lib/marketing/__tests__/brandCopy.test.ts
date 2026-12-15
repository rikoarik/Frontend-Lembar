import { describe, expect, it } from 'vitest';
import { publicBrandCopy } from '../brandCopy';

describe('Forma Class CMS display compatibility', () => {
  it('updates legacy names while preserving documents and URLs', () => {
    expect(publicBrandCopy('lembar')).toBe('Forma Class');
    expect(publicBrandCopy('Harga lembar — paket untuk guru')).toBe(
      'Harga Forma Class — paket untuk guru',
    );
    expect(publicBrandCopy('Lembar soal siap dicetak')).toBe('Lembar soal siap dicetak');
    expect(publicBrandCopy('Dari materi menjadi lembar ujian')).toBe(
      'Dari materi menjadi lembar ujian',
    );
    expect(publicBrandCopy('https://app.lembar.web.id')).toBe('https://app.lembar.web.id');
  });
});
