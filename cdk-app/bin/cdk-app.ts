#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { ProductSpecificationsApiStack102920252011 } from '../lib/cdk-app-stack';

const app = new cdk.App();
new ProductSpecificationsApiStack102920252011(app, 'ProductSpecificationsApiStack102920252011', {
  env: { 
    account: process.env.CDK_DEFAULT_ACCOUNT, 
    region: process.env.CDK_DEFAULT_REGION 
  },
});