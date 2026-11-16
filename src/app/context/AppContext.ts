import { Injectable } from '@angular/core';
import { format, isMatch } from 'date-fns';
import { Advertising } from '../models/Advertising.model';
import { Team } from '../models/Team.model';
import { Config } from '../models/Config.model';
import { TeamPerson } from '../models/TeamPerson.model';

@Injectable({ providedIn: 'root' })
export class AppContext {
  public config: Config;
  public advertising: Advertising;
  public team: Team;

  public processData() {
    this.processPhotos(this.config.photoUrlPrefix);
    this.processAdvertisingCompanies(this.config.finances.logoUrlPrefix);
    this.processMembers(this.team.persons, this.config.team.personUrlPrefix);
  }

  private processPhotos(photoUrlPrefix: string): void {
    this.config.photos.forEach((row) =>
      row.forEach((photo) => {
        photo.mainUrl = photoUrlPrefix + '/' + photo.main;
        photo.smallUrl = photoUrlPrefix + '/' + photo.small;
      }),
    );
  }

  private processAdvertisingCompanies(logoUrlPrefix: string): void {
    const today = format(new Date(), 'yyyy-MM-dd');
    this.advertising.companies = this.advertising.companies.filter((item) => {
      if (!item.endDate) {
        return true;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(item.endDate) || !isMatch(item.endDate, 'yyyy-MM-dd')) {
        throw new Error(`Invalid sponsor endDate for ${item.name}: ${item.endDate}`);
      }
      return item.endDate >= today;
    });
    this.advertising.companies.forEach((item) => (item.logoUrl = logoUrlPrefix + '/' + item.logo));
  }

  private processMembers(
    teamPersons: { [code: string]: TeamPerson },
    personUrlPrefix: string,
  ): void {
    this.team.team.forEach((member) => {
      member.person = teamPersons[member.personCode];
      member.imageUrl = personUrlPrefix + '/' + member.person.image;
    });
  }
}
