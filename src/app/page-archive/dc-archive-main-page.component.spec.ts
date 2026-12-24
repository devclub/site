import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ArchiveContext } from '../context/ArchiveContext';
import { Meeting } from '../models/Meeting.model';
import { Speaker } from '../models/Speaker.model';
import { Speech } from '../models/Speech.model';
import { DcArchiveMainPageComponent } from './dc-archive-main-page.component';

describe('DcArchiveMainPageComponent search', () => {
  const year = new Date().getFullYear();
  let archive: ArchiveContext;
  let component: DcArchiveMainPageComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), DcArchiveMainPageComponent] });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    archive = TestBed.inject(ArchiveContext);

    const alice = Object.assign(new Speaker(), { names: { en: 'Alice Morgan', et: 'Alice M.' } });
    const bob = Object.assign(new Speaker(), { names: { en: 'Bob Chen' } });
    const currentTalks = [
      Object.assign(new Speech(), { speakers: [alice], titles: { en: 'Better builds' }, labels: ['builds'] }),
      Object.assign(new Speech(), { speakers: [bob], titles: { en: 'Safer releases' }, labels: ['releases'] })
    ];
    const olderTalk = Object.assign(new Speech(), {
      speakers: [alice, bob], descr: { en: ['Build history'] }, labels: ['builds']
    });
    archive.meetings.push(
      Object.assign(new Meeting(), { num: 2, season: year, speeches: currentTalks }),
      Object.assign(new Meeting(), { num: 1, season: year - 1, speeches: [olderTalk] })
    );
    component = TestBed.inject(DcArchiveMainPageComponent);
  });

  it('finds localized speaker names across seasons without hiding talks in the shared archive', () => {
    component.searchBySpeaker('ALICE M.');

    expect(component.visibleMeetings.map(meeting => meeting.num)).toEqual([2, 1]);
    expect(component.visibleMeetings[0].speeches.map(speech => speech.hiddenByFilter)).toEqual([false, true]);
    expect(archive.meetings[0].speeches[1].hiddenByFilter).toBe(false);

    component.searchBySpeaker('unknown');
    expect(component.visibleMeetings).toEqual([]);
    component.searchBySpeaker('');
    expect(component.visibleMeetings).toEqual([archive.meetings[0]]);
  });

  it('combines an applied tag with other filters without using unselected tag text', () => {
    component.updateLabelQuery('rele');
    component.searchBySpeaker('Bob');
    component.searchByTexts('history');
    expect(component.visibleMeetings.map(meeting => meeting.num)).toEqual([1]);

    component.searchByLabel('releases');
    expect(component.visibleMeetings).toEqual([]);
    component.updateLabelQuery('');
    expect(component.visibleMeetings.map(meeting => meeting.num)).toEqual([1]);
  });
});
