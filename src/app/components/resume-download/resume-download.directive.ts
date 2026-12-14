import { Directive } from '@angular/core';
import { RESUME } from '../../data/resume.data';

@Directive({
  selector: 'a[appResumeDownload]',
  host: {
    '[href]': 'resume.href',
    '[attr.download]': 'resume.fileName',
  },
})
export class ResumeDownloadLink {
  protected readonly resume = RESUME;
}
