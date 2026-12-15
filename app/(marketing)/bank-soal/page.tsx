import { featureMetadata, featurePage } from '../Feature';
export const generateMetadata = () => featureMetadata('bank');
export default function Page() {
  return featurePage('bank');
}
