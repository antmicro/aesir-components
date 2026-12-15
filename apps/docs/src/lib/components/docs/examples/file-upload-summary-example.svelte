<script>
  import { AesirFileUpload } from '@aesir/svelte';
  let filename = $state('No image selected');
</script>

<AesirFileUpload label="Choose a cover image" accept="image/*" showList={false} onselect={([file]) => (filename = file.name)} />
<output>{filename}</output>
