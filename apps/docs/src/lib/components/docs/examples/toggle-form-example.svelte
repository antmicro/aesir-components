<script>
  import { AesirToggle } from '@aesir/svelte';

  let saved = $state(false);
</script>

<form
  onsubmit={(event) => {
    event.preventDefault();
    saved = true;
  }}
  onreset={() => (saved = false)}
>
  <AesirToggle type="submit" controlled pressed={saved}>Save preference</AesirToggle>
  <AesirToggle type="reset" controlled pressed={!saved}>Reset preference</AesirToggle>
</form>
<p role="status">{saved ? 'Preference saved' : 'Default preference'}</p>
