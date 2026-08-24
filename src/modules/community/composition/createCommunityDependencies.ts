import { publicEnvironment } from "@/shared/config/publicEnvironment";
import { CommunityService } from "../application/services/CommunityService";
import { CommunityResponseParser } from "../infrastructure/http/CommunityResponseParser";
import { HttpCommunityRepository } from "../infrastructure/http/HttpCommunityRepository";

export interface CommunityDependencies {
  readonly communityService: CommunityService;
}

export function createCommunityDependencies(): CommunityDependencies {
  return {
    communityService: new CommunityService(
      new HttpCommunityRepository(
        publicEnvironment.apiBaseUrl,
        new CommunityResponseParser(),
      ),
    ),
  };
}
