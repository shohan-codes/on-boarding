import { Module } from '@nestjs/common';
import { OnboardingController } from './onboarding.controller';
import { OnboardingFinalizerService } from './onboarding-finalizer.service';
import { OnboardingService } from './onboarding.service';

@Module({
    controllers: [OnboardingController],
    providers: [OnboardingService, OnboardingFinalizerService],
    exports: [OnboardingService],
})
export class OnboardingModule {}
