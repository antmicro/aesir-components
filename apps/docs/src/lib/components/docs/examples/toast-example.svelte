<script>
  import { AesirButton, toast } from '@aesir/svelte';

  function deploy(fails = false) {
    const request = new Promise((resolve, reject) => {
      setTimeout(() => (fails ? reject(new Error('The deployment could not reach the registry.')) : resolve('2.4.1')), 1200);
    });

    return toast
      .promise(request, {
        loading: 'Deploying release…',
        success: (version) => `Version ${version} is live`,
        error: (error) => ({ title: 'Deployment failed', description: error.message })
      })
      .catch(() => {
        // The toast displays the failure.
      });
  }
</script>

<AesirButton onclick={() => deploy()}>Deploy release</AesirButton>
<AesirButton variant="outline" onclick={() => deploy(true)}>Simulate failure</AesirButton>
