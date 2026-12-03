import { GemeenteNijmegenCdkApp } from '@gemeentenijmegen/projen-project-type';
import { GithubCredentials, PullRequestLintTrigger } from 'projen/lib/github';
const project = new GemeenteNijmegenCdkApp({
  cdkVersion: '2.1.0',
  defaultReleaseBranch: 'main',
  name: 'aws-monitoring',
  projenrcTs: true,
  // to resolve "On December 2, 2026, GitHub will enforce the default policy for affected repositories that were using the default pull_request_target policy before general availability."
  githubOptions: {
    projenCredentials: GithubCredentials.fromApp(),
    mergify: false,
    pullRequestLintOptions: {
      trigger: PullRequestLintTrigger.PULL_REQUEST,
      semanticTitleOptions: {
        types: ['fix', 'feat', 'chore', 'docs', 'test'],
      },
    },
  },
  depsUpgradeOptions: {
    workflowOptions: {
      branches: ['sandbox'],
      labels: ['auto-merge'],
    },
  },
  deps: [
    '@gemeentenijmegen/aws-constructs',
    '@gemeentenijmegen/utils',
    'aws-cdk-lib',
    'constructs',
    'cdk-nag',
    'axios',
    '@types/aws-lambda',
    '@aws-cdk/aws-apigatewayv2-alpha',
    '@aws-cdk/aws-apigatewayv2-integrations-alpha',
    '@aws-sdk/client-sqs',
    '@aws-sdk/client-securityhub',
    '@aws-sdk/client-organizations',
    '@aws-sdk/client-cloudwatch',
    '@aws-sdk/client-cloudwatch-logs',
    '@aws-sdk/client-s3',
    '@aws-sdk/client-sts',
    '@aws-sdk/client-sns',
    '@aws-sdk/client-dynamodb',
    '@aws-sdk/lib-dynamodb',
    '@aws-lambda-powertools/logger',
    'cdk-stacksets',
    '@gemeentenijmegen/projen-project-type',
  ],
  devDeps: [
    'axios-mock-adapter',
    'aws-sdk-client-mock',
  ],
  jestOptions: {
    jestConfig: {
      globals: {
        'ts-jest': {
          tsconfig: 'test/tsconfig.json',
          isolatedModules: true,
        },
      },
    },
  },
  tsconfig: {
    compilerOptions: {
      isolatedModules: true,
    },
  },
});
project.tasks.tryFind('cfn-lint')?.reset('cfn-lint cdk.out/**/*.template.json -i W3005 W2001 W3696');
// to resolve "On December 2, 2026, GitHub will enforce the default policy for affected repositories that were using the default pull_request_target policy before general availability."
const autoMerge = project.github?.tryFindWorkflow('auto-merge')?.file;
autoMerge?.addOverride('on.pull_request', { types: ['labeled', 'opened', 'synchronize', 'reopened', 'ready_for_review'] });
autoMerge?.addDeletionOverride('on.pull_request_target');
project.synth();
