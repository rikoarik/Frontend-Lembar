import { featureMetadata, featurePage } from '../Feature';
export const generateMetadata = () => featureMetadata('teacher');
export default function Page() {
  return featurePage('teacher');
}
